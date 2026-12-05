from collections.abc import Iterable

from app.models import Product, ProductStock
from app.schemas import StockItem


def sync_stock(product: Product, quantities: Iterable[StockItem] | None = None) -> None:
    """Deja una fila de stock por cada combinación de talla y color del producto.

    Las combinaciones que siguen existiendo conservan su cantidad salvo que `quantities` la cambie,
    las nuevas parten en 0 y las que ya no corresponden se eliminan.
    """
    given = {(item.size, item.color): item.quantity for item in quantities or []}
    current = {(row.size, row.color): row for row in product.stock}
    rows: list[ProductStock] = []
    for size in dict.fromkeys(product.sizes):
        for color in dict.fromkeys(product.colors):
            row = current.get((size, color)) or ProductStock(size=size, color=color, quantity=0)
            row.quantity = given.get((size, color), row.quantity)
            rows.append(row)
    product.stock = rows
