# FASE 7 — Tiempo real: canales, tablero en vivo y pantalla pública

Lee `docs/MIGRACION.md` §8 y el skill `realtime-reverb`.

## Tareas

1. **Canales** en `routes/channels.php`: `orders.admin` (privado; admin y employee activos) y confirmar `orders.display` como público.
2. **Frontend admin/employee**: suscripción a `orders.admin` en tablero y cola de delivery; ante `OrderChanged`, `router.reload({ only: ['orders'] })` con debounce ≈300 ms. Indicador discreto de conexión (conectado / reconectando).
3. **Pantalla pública `/pantalla`**:
    - Ruta pública sin autenticación; layout propio a pantalla completa, texto grande, alto contraste, claro/oscuro.
    - Dos columnas: "En preparación" (pending, preparing) y "Listas" (ready).
    - Cada tarjeta: con cuenta → nombre completo + correo enmascarado (`MaskedEmail` solo presenta lo que ya viene enmascarado); sin cuenta → código grande.
    - Carga inicial por props (solo locales activas, ya enmascaradas desde el servidor) y luego `orders.display`.
    - Animaciones al entrar, mover de columna y salir (`complete`/`canceled` desaparecen); respetar `prefers-reduced-motion`.
    - Reconexión automática y recarga de props al reconectar.
4. Verificar que **ninguna** orden de delivery ni dato sensible llegue a la pantalla ni al canal público.

## Pruebas

- Autorización de canales por rol (admin/employee sí; client/invitado no).
- Payload del evento público exacto y sin correo completo, teléfono, dirección ni montos.
- No se emite evento público para delivery.
- La ruta `/pantalla` responde sin sesión y su prop inicial ya viene enmascarada.

## Criterios de aceptación

Dos pestañas: crear/avanzar una orden en el tablero y verla aparecer, moverse y salir en `/pantalla` sin recargar. `/verificar` limpio.
