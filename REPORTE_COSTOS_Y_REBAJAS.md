# Reporte: precio de costo, rebajas con glosa y ganancia

Proyecto Vykron7 · 14 de diciembre de 2026

> Cambios **sin commit** todavía. Pasan los tests del backend (46), mypy, TypeScript y ESLint.
> **No se probó en el navegador**: revisar los flujos de la sección 2 antes de subir.

---

## 1. Qué se hizo (en simple)

- Cada producto tiene un **precio de costo**. Solo lo ve el admin y **no sale en la tienda**.
- Al vender, se puede vender **una o más unidades a otro precio** (ej. a precio costo) y es
  obligatorio escribir el **motivo** (la glosa) cuando el precio baja del normal.
- Cada venta guarda una copia del **precio de lista**, el **precio vendido**, la **glosa** y el **costo**
  del momento. Si después cambias el precio o el costo del producto, las ventas pasadas no cambian.
- El dashboard muestra **Ganancia**, **Margen %** y **Descuentos** (plata que se dejó de cobrar).
- Además, se arregló cómo se ve el **detalle de producto en móvil** (el modal ahora hace scroll y el
  botón de WhatsApp queda fijo abajo).

---

## 2. Cómo se usa

### Cargar el costo de un producto
Admin → Productos → abrir producto → campo **"Precio de costo (CLP)"** → Guardar.

Las ventas de productos **sin costo cargado no entran en la ganancia** (el dashboard avisa cuántas
quedaron fuera).

### Vender desde una reserva (rebaja por unidad)
Admin → Reservas → abrir la reserva → sección **"Pasar a venta"**.

Ejemplo: reserva de 5 poleras a $15.000, una se vende a precio costo.

1. En la polera, apretar **"Vender unidades a otro precio"**.
2. Unidades: **1**. Precio por unidad: **10000** (o usar el atajo **"usar precio costo"**).
3. Como el precio es menor, aparece **Motivo** (obligatorio): *"precio costo porque tenía una mancha"*.
4. Las otras 4 se venden solas a precio normal. Abajo se ve el total a registrar y cuánto suman las rebajas.
5. **Pasar a venta** → en Pedidos quedan dos ventas: 1 × $10.000 con la glosa, y 4 × $15.000.

Se pueden agregar varias rebajas al mismo producto (distintos precios y motivos).

### Vender desde Pedidos (venta directa, sin reserva)
Admin → Pedidos → **Registrar venta**.

- Muestra precio de lista, costo y ganancia por unidad, y un botón **"Vender a precio costo"**.
- Si el precio unitario es menor al de lista, el **motivo del descuento** es obligatorio.
- Ojo: aquí el precio y el motivo aplican a **todas las unidades de esa venta**. Si de varias solo una
  va rebajada, registrarla aparte con cantidad 1.

### Listado de ventas (Pedidos → Últimas ventas)
Cada venta muestra su **ganancia** (en rojo si fue bajo costo) y, si tuvo rebaja, una línea tipo:
`−$5.000 bajo lista ($15.000 c/u) · precio costo porque tenía una mancha`.

---

## 3. Antes de desplegar

- **El `backend/.env` local apunta a la base de Neon de producción.** Al arrancar, el backend agrega
  solo las columnas nuevas (no borra ni modifica datos):
  - `products.cost_price`
  - `orders.list_price`, `orders.discount_reason`, `orders.unit_cost`
  
  Lo hace `upgrade_schema()` en `backend/app/database.py`. Es idempotente (se probó dos veces seguidas
  sobre una copia de `vykron7.db`).
- **Desplegar primero el backend, después el frontend**: el dashboard nuevo espera los campos nuevos
  de las métricas.
- Las ventas antiguas quedan sin precio de lista (se asume que fueron sin descuento) y sin costo
  (no cuentan en la ganancia).

---

## 4. Detalle técnico (dónde está cada cosa)

### Backend
| Archivo | Cambio |
| --- | --- |
| `app/models.py` | `Product.cost_price`; `Order.list_price`, `discount_reason`, `unit_cost` |
| `app/database.py` | `upgrade_schema()`: agrega columnas que falten en tablas existentes |
| `app/main.py` | Llama a `upgrade_schema()` al arrancar |
| `app/schemas.py` | `AdminProductRead` (con costo), `costPrice` en create/update, campos nuevos en `OrderCreate`/`OrderRead`, `ReservationSaleLine` y `ReservationComplete`, totales nuevos en `MetricsTotals` |
| `app/routers/products.py` | Nuevos `GET /api/admin/products` y `/api/admin/products/{id}` (requieren sesión). Los `/api/products` públicos **no** devuelven costo |
| `app/routers/orders.py` | Guarda precio de lista y costo; exige `discountReason` si el precio baja del de lista |
| `app/routers/reservations.py` | `POST /complete` acepta `{ lines: [{ itemIndex, quantity, unitPrice, discountReason }] }`. Los productos sin líneas van completos a su precio; si vienen, las líneas deben sumar las unidades reservadas. Body vacío = comportamiento anterior |
| `app/routers/metrics.py` | `discounts`, `cost`, `profit`, `ordersWithoutCost` en los totales |
| `tests/` | Tests de costo solo para admin, glosa obligatoria, ganancia y rebaja de 1 unidad en reserva |

**Reglas de cálculo**
- Descuento de una venta = `(list_price − unit_price) × quantity`, solo si es positivo.
- Ganancia = ingresos de ventas con costo − `unit_cost × quantity` de esas ventas.
- Margen = ganancia / ingresos de ventas con costo.
- En reservas, el **precio de la reserva** se toma como precio de lista.
- Si el precio no baja del de lista, la glosa se descarta.

### Frontend
| Archivo | Cambio |
| --- | --- |
| `src/lib/types.ts` | `AdminProduct`, `ReservationSaleLine`, campos nuevos en `Order`, `OrderInput`, `MetricsTotals` |
| `src/app/admin/actions.ts` | `costPrice` en productos, `discountReason` en pedidos, `completeReservation(id, lines)` |
| `productos/product-form.tsx`, `productos/[id]/page.tsx` | Campo de costo; el edit usa `/admin/products/{id}` |
| `pedidos/order-form.tsx` | Resumen precio/costo/ganancia, botón precio costo, motivo obligatorio |
| `pedidos/page.tsx` | Ganancia y rebaja con glosa en cada venta |
| `reservas/complete-sale-form.tsx` (nuevo) | Formulario "Pasar a venta" con rebajas por unidad |
| `reservas/[id]/page.tsx` | Usa el formulario nuevo en lugar del botón de confirmación |
| `src/app/dashboard/page.tsx` | Indicadores Ganancia, Margen y Descuentos |
| `src/components/product-modal.tsx` | Arreglo del modal en móvil |

---

## 5. Pendiente / por decidir

1. **Pedidos con rebaja parcial**: ¿separar unidades dentro de una misma venta, igual que en reservas?
   Hoy hay que registrar la unidad rebajada como venta aparte.
2. **Ventas antiguas sin costo**: ¿agregar una forma de asignarles costo después?
3. **Glosa**: hoy es texto libre. ¿Motivos predefinidos (precio costo, falla, cliente frecuente,
   liquidación…) + texto opcional?
4. **Costo por variante**: ¿el costo cambia por talla/color o basta uno por producto?
5. **Editar una venta**: hoy solo se puede borrar y registrar de nuevo.
