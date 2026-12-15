# FASE 6 — Employee y admin: mostrador, tablero, delivery, historial, usuarios

Lee `docs/MIGRACION.md` §4, §6, §7, §9 y los skills `orders-domain`, `inertia-react-frontend`, `port-from-v12` (v12: `AdminDashboardView`, `DeliveryOrdersView`, `AdminOrdersView`).

## Tareas (admin + employee, salvo que se indique)

1. **Checkout de mostrador** (solo local): dos modos con tabs: (a) _Con cuenta_: escribir correo → buscar usuario → confirmar nombre → crear; (b) _Sin cuenta_: solo nombre → crear y mostrar el código. Reutiliza el catálogo/carrito del quiosco. Estado de envío y errores con `setError`.
2. **Tablero de pedidos**: columnas por estado (pending, preparing, ready), `OrderCard` con ítems, tipo, nombre/código, teléfono (si hay), hora. Botones para avanzar al siguiente estado permitido y `ConfirmDialog` para cancelar (solo desde pending/preparing). Los botones se generan desde `allowedTransitions`, no hardcodeados.
3. **Cola de delivery**: órdenes `home_delivery = true` activas, con dirección y **teléfono** visibles, y flujo pending → preparing → sent → complete.
4. **Historial por fecha**: `Calendar` + `Popover` de shadcn, filtro por estado y tipo, paginación (`DataPagination`), `EmptyState`.
5. **Gestión de usuarios** (solo admin): listado con búsqueda por nombre/correo y filtro por rol/estado; acciones bloquear/desbloquear y suspender (diálogo con fecha de fin y motivo opcional)/levantar; indicadores visibles del estado; no mostrar acciones sobre sí mismo ni sobre otros admin. Usa las Actions de la fase 3.
6. Refresco provisional con `router.reload({ only })` manual/botón; el tiempo real se conecta en la fase 7.

## Pruebas

Feature tests por rol (employee no accede a usuarios/productos), transiciones desde la UI, mostrador con y sin cuenta, filtros del historial, acciones de usuarios.

## Criterios de aceptación

Un employee atiende una orden de punta a punta; un admin gestiona usuarios; los permisos se respetan en backend; `/verificar` limpio.

## No hacer

Canales/Echo ni `/pantalla` (fase 7).
