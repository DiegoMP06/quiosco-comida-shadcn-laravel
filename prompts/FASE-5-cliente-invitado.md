# FASE 5 — Cliente e invitado: quiosco, carrito, checkout, direcciones, mis pedidos

Lee `docs/MIGRACION.md` §4, §7 y §9, y los skills `inertia-react-frontend`, `orders-domain`, `port-from-v12`. Consulta los equivalentes v12 (`KioskView`, `OrderSummaryView`, direcciones con Leaflet, `ClientDashboardView`) solo como referencia.

## Tareas

1. **Quiosco** (`KioskController`, página kiosk): productos disponibles agrupados por categoría con variantes e imágenes (media `card`), buscador/filtro por categoría, `Dialog` para elegir variante y cantidad. Accesible a invitado y cliente.
2. **Carrito** con Zustand + persistencia: agregar/quitar/cambiar cantidad por `product_variant_id`, total con `lib/money.ts`. Al cerrar sesión o completar la orden, se limpia.
3. **Checkout/resumen**:
    - Cliente: elegir local o delivery; delivery exige dirección guardada y teléfono (si falta, enlace a Ajustes → Perfil).
    - Invitado: solo local; pide nombre. **La opción de delivery no se muestra**, y el backend también la rechaza.
    - Tras crear: pantalla de confirmación. Para invitado muestra el **código** grande (y lo conserva en sesión para no perderlo al recargar).
4. **Direcciones** (solo cliente): lista, crear, editar, eliminar con `ConfirmDialog`; formulario complejo con `Form` de shadcn y mapa Leaflet (tema claro/oscuro, marcador arrastrable, lat/lng validados). Datos por props, mutaciones con `router`. Policy `UserAddress` activa.
5. **Mis pedidos** (cliente): historial paginado con `OrderCard` + `StatusBadge`, detalle con ítems, tipo y estado.
6. Todo en español, solo Lucide y Sonner, sin React Query/SWR.

## Pruebas

Feature tests de cada endpoint por rol (invitado/cliente), de las reglas de checkout y de la Policy de direcciones. Si hay pruebas de navegador disponibles, un flujo feliz invitado y uno cliente.

## Criterios de aceptación

Un invitado puede pedir en local y ver su código; un cliente puede pedir local y delivery con dirección; no se pueden ver/editar datos ajenos; `/verificar` limpio.

## No hacer

Pantallas de employee/admin ni tiempo real.
