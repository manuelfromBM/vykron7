from collections import defaultdict
from datetime import date, datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import ColumnElement, func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import HomeVisit, Order, Product, WhatsAppClick
from app.schemas import (
    CATEGORY_LABELS,
    BatchMonth,
    BatchProduct,
    BatchReport,
    CategorySales,
    DailyPoint,
    Metrics,
    MetricsTotals,
    ProductClicks,
    ProductSales,
    VisitStats,
    WhatsAppClickCreate,
)
from app.security import require_admin
from app.timeutils import local_midnight_utc, to_local_date, today_local

router = APIRouter(tags=["métricas"])

DbSession = Annotated[Session, Depends(get_db)]

_TOP_LIMIT = 10


@router.post("/events/whatsapp-click", status_code=status.HTTP_204_NO_CONTENT)
def track_whatsapp_click(payload: WhatsAppClickCreate, db: DbSession) -> Response:
    if payload.product_id is not None and db.get(Product, payload.product_id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Producto no encontrado")
    db.add(WhatsAppClick(product_id=payload.product_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/events/home-visit", status_code=status.HTTP_204_NO_CONTENT)
def track_home_visit(db: DbSession) -> Response:
    db.add(HomeVisit())
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


def _visit_stats(db: Session) -> VisitStats:
    month_start = today_local().replace(day=1)
    previous_month_start = (month_start - timedelta(days=1)).replace(day=1)
    this_month_utc = local_midnight_utc(month_start)
    previous_month_utc = local_midnight_utc(previous_month_start)

    def count(*conditions: ColumnElement[bool]) -> int:
        return db.scalar(select(func.count()).select_from(HomeVisit).where(*conditions)) or 0

    return VisitStats(
        total=count(),
        this_month=count(HomeVisit.created_at >= this_month_utc),
        previous_month=count(HomeVisit.created_at >= previous_month_utc, HomeVisit.created_at < this_month_utc),
    )


def _discount(order: Order) -> int:
    # Ventas sin list_price (anteriores al campo) cuentan como vendidas a precio de lista.
    if order.list_price is None or order.unit_price >= order.list_price:
        return 0
    return (order.list_price - order.unit_price) * order.quantity


def _totals(orders: list[Order], clicks: int) -> MetricsTotals:
    revenue = sum(o.quantity * o.unit_price for o in orders)
    with_cost = [o for o in orders if o.unit_cost is not None]
    cost = sum(o.quantity * (o.unit_cost or 0) for o in with_cost)
    return MetricsTotals(
        revenue=revenue,
        orders=len(orders),
        units=sum(o.quantity for o in orders),
        whatsapp_clicks=clicks,
        average_order_value=round(revenue / len(orders)) if orders else 0,
        discounts=sum(_discount(o) for o in orders),
        cost=cost,
        profit=sum(o.quantity * o.unit_price for o in with_cost) - cost,
        orders_without_cost=len(orders) - len(with_cost),
    )


def _orders_between(db: Session, start: datetime, end: datetime) -> list[Order]:
    return list(db.scalars(select(Order).where(Order.sold_at >= start, Order.sold_at < end)))


def _clicks_between(db: Session, start: datetime, end: datetime) -> list[WhatsAppClick]:
    stmt = select(WhatsAppClick).where(WhatsAppClick.created_at >= start, WhatsAppClick.created_at < end)
    return list(db.scalars(stmt))


@router.get("/metrics", dependencies=[Depends(require_admin)])
def get_metrics(db: DbSession, days: Annotated[int, Query(ge=1, le=365)] = 30) -> Metrics:
    today = today_local()
    since = today - timedelta(days=days - 1)
    start = local_midnight_utc(since)
    end = local_midnight_utc(today + timedelta(days=1))
    previous_start = local_midnight_utc(since - timedelta(days=days))

    orders = _orders_between(db, start, end)
    clicks = _clicks_between(db, start, end)
    previous_orders = _orders_between(db, previous_start, start)
    previous_clicks = db.scalar(
        select(func.count())
        .select_from(WhatsAppClick)
        .where(WhatsAppClick.created_at >= previous_start, WhatsAppClick.created_at < start)
    )

    # Agrupar por día en Python: la zona horaria de la tienda no la resuelve igual cada motor SQL.
    daily: dict[date, DailyPoint] = {
        since + timedelta(days=i): DailyPoint(date=since + timedelta(days=i), revenue=0, units=0, clicks=0)
        for i in range(days)
    }
    product_sales: dict[str | None, ProductSales] = {}
    category_sales: dict[str, CategorySales] = {
        category: CategorySales(category=category, label=label, units=0, revenue=0)
        for category, label in CATEGORY_LABELS.items()
    }
    for order in orders:
        amount = order.quantity * order.unit_price
        point = daily[to_local_date(order.sold_at)]
        point.revenue += amount
        point.units += order.quantity

        # Productos eliminados (product_id nulo) se agrupan por el nombre guardado en la venta.
        key = order.product_id or f"deleted:{order.product_name}"
        sales = product_sales.setdefault(
            key, ProductSales(product_id=order.product_id, name=order.product_name, units=0, revenue=0)
        )
        sales.units += order.quantity
        sales.revenue += amount

        category = category_sales.get(order.category)
        if category is not None:
            category.units += order.quantity
            category.revenue += amount

        if order.unit_cost is not None:
            cost = order.quantity * order.unit_cost
            point.profit += amount - cost
            for bucket in (sales, category):
                if bucket is not None:
                    bucket.cost += cost
                    bucket.profit += amount - cost

    clicks_by_product: dict[str, int] = defaultdict(int)
    for click in clicks:
        daily[to_local_date(click.created_at)].clicks += 1
        if click.product_id is not None:
            clicks_by_product[click.product_id] += 1

    name_rows = db.execute(select(Product.id, Product.name).where(Product.id.in_(clicks_by_product)))
    names: dict[str, str] = {product_id: name for product_id, name in name_rows}
    units_by_product = {s.product_id: s.units for s in product_sales.values() if s.product_id}
    top_clicked = [
        ProductClicks(product_id=pid, name=names.get(pid, pid), clicks=count, units=units_by_product.get(pid, 0))
        for pid, count in clicks_by_product.items()
    ]

    return Metrics(
        days=days,
        since=since,
        totals=_totals(orders, len(clicks)),
        previous_totals=_totals(previous_orders, previous_clicks or 0),
        daily=list(daily.values()),
        top_products=sorted(product_sales.values(), key=lambda s: (-s.units, -s.revenue))[:_TOP_LIMIT],
        top_profit=sorted(
            (s for s in product_sales.values() if s.cost > 0 or s.profit != 0),
            key=lambda s: (-s.profit, -s.units),
        )[:_TOP_LIMIT],
        top_clicked=sorted(top_clicked, key=lambda c: -c.clicks)[:_TOP_LIMIT],
        by_category=sorted(category_sales.values(), key=lambda c: -c.revenue),
        visits=_visit_stats(db),
    )


def _batch_key(name: str) -> tuple[int, str]:
    # "Sin lote" al final; el resto por nombre (ej. "Lote 1", "Lote 2"...).
    return (1 if name == "" else 0, name.lower())


@router.get("/metrics/batches", dependencies=[Depends(require_admin)])
def get_batch_metrics(db: DbSession) -> list[BatchReport]:
    """Ventas, costo y ganancia por lote, de todo el historial (no depende del periodo)."""
    products = {product.id: product for product in db.scalars(select(Product))}
    orders = list(db.scalars(select(Order).order_by(Order.sold_at)))

    batches: dict[str, dict[str, BatchProduct]] = defaultdict(dict)
    for product in products.values():
        batches[product.batch][product.id] = BatchProduct(
            product_id=product.id,
            name=product.name,
            price=product.price,
            cost_price=product.cost_price,
            stock=sum(row.quantity for row in product.stock),
            units_sold=0,
            revenue=0,
            sold_cost=0,
        )

    months: dict[str, dict[str, BatchMonth]] = defaultdict(dict)
    profit: dict[str, int] = defaultdict(int)
    for order in orders:
        product = products.get(order.product_id) if order.product_id else None
        # Las ventas de productos eliminados ya no tienen lote: van a "Sin lote".
        batch = product.batch if product else ""
        key = order.product_id or f"deleted:{order.product_name}"
        row = batches[batch].setdefault(
            key,
            BatchProduct(
                product_id=None, name=order.product_name, price=0, cost_price=None,
                stock=0, units_sold=0, revenue=0, sold_cost=0,
            ),
        )
        amount = order.quantity * order.unit_price
        row.units_sold += order.quantity
        row.revenue += amount

        month_key = to_local_date(order.sold_at).strftime("%Y-%m")
        month = months[batch].setdefault(month_key, BatchMonth(month=month_key, units=0, revenue=0, cost=0, profit=0))
        month.units += order.quantity
        month.revenue += amount
        if order.unit_cost is not None:
            cost = order.quantity * order.unit_cost
            row.sold_cost += cost
            month.cost += cost
            month.profit += amount - cost
            profit[batch] += amount - cost

    reports = []
    for name in sorted(batches, key=_batch_key):
        rows = sorted(batches[name].values(), key=lambda p: (-p.revenue, p.name))
        reports.append(
            BatchReport(
                name=name,
                products=rows,
                months=sorted(months[name].values(), key=lambda m: m.month, reverse=True),
                total_cost=sum(p.sold_cost + p.stock * (p.cost_price or 0) for p in rows),
                units_sold=sum(p.units_sold for p in rows),
                stock=sum(p.stock for p in rows),
                revenue=sum(p.revenue for p in rows),
                profit=profit[name],
                products_without_cost=sum(1 for p in rows if p.product_id and p.cost_price is None),
            )
        )
    return reports
