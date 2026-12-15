# FASE 4 — Órdenes: backend (Actions, estados, código, eventos)

Lee `docs/MIGRACION.md` §7 y §8 y los skills `orders-domain`, `laravel-backend`, `realtime-reverb`. Trabaja solo en `quiosco-web/`.

## Tareas

1. `OrderStatusesEnum::allowedTransitions(bool $homeDelivery)` con la matriz exacta de §7.
2. **Actions** (`app/Actions/Orders/`):
    - `GenerateOrderCodeAction`: 6 chars, alfabeto sin 0/O/1/I, sin colisiones (reintento dentro de transacción).
    - `CreateOrderAction`: recibe actor (User|null), ítems (`product_variant_id`, `quantity`), tipo (local/delivery), y datos opcionales (`customer_name`, `customer_email`, `user_address_id`). Reglas:
        - Cliente con cuenta: local o delivery (delivery requiere dirección propia y `phone` guardado).
        - Invitado: solo local, requiere `customer_name`, genera `code`.
        - Mostrador (employee/admin): solo local; con cuenta (por correo existente → `user_id`+`created_by`) o sin cuenta (`customer_name`+`code`+`created_by`).
        - Rechaza `home_delivery` sin usuario o desde mostrador, usuarios no activos y variantes no disponibles.
        - Calcula `total` y congela `unit_price` en servidor, todo en `DB::transaction`.
    - `UpdateOrderStatusAction`: valida transición, fija `completed_at` al completar, solo admin/employee.
3. **Form Requests**: `StoreOrderRequest` (cliente/invitado), `StoreCounterOrderRequest` (mostrador), `UpdateOrderStatusRequest`. Mensajes en español.
4. **Eventos** (solo clases y despacho; canales y pantalla en fase 7): `OrderChanged` (privado `orders.admin`) y `OrderDisplayUpdated` (público `orders.display`, solo local, payload exacto del skill `realtime-reverb`), ambos `ShouldBroadcast` + `ShouldDispatchAfterCommit`. `App\Support\MaskEmail` con tests.
5. **Controladores y rutas** (solo backend; las vistas llegan en fases 5 y 6): invokables para crear orden, cambiar estado, buscar usuario por correo (mostrador); aplicar middleware de rol y `OrderPolicy`.

## Pruebas (Pest)

Todo lo listado en el skill `pest-testing` para órdenes, código único, transiciones y payload de eventos (usando `Event::fake()`).

## Criterios de aceptación

Tests verdes, sin lógica de negocio en controladores, sin números mágicos, `/verificar` limpio.

## No hacer

Pantallas, canales de Echo en el frontend, `/pantalla`.
