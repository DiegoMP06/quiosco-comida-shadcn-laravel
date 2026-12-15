---
name: realtime-reverb
description: Tiempo real con Laravel Reverb y Echo en quiosco-web: canales privado y público, eventos, enmascarado de correo, pantalla pública /pantalla y refresco del tablero. Úsala al tocar broadcasting, eventos, canales o la pantalla pública.
---

# Tiempo real (Reverb)

## Canales

| Canal            | Tipo    | Quién           | Uso                        |
| ---------------- | ------- | --------------- | -------------------------- |
| `orders.admin`   | privado | admin, employee | tablero y cola de delivery |
| `orders.display` | público | cualquiera      | pantalla `/pantalla`       |

- La autorización de `orders.admin` vive en `routes/channels.php` y usa `RolesEnum` (más `isActive()`).

## Eventos

- `OrderChanged` → canal privado `orders.admin`. Payload mínimo (id, status, tipo). El frontend responde con `router.reload({ only: ['orders'] })`; **no** se envían datos completos por el socket.
- `OrderDisplayUpdated` → canal público `orders.display`. Evento **aparte**, solo para órdenes `home_delivery = false`.
    - Payload exacto: `{ id, status, display_name, masked_email, code }`.
    - Con cuenta: `display_name` = nombre completo, `masked_email` enmascarado, `code` null. Sin cuenta: `display_name` null, `masked_email` null, `code` = código.
    - Al llegar a `complete` o `canceled` se emite con `status` final para que la pantalla lo retire.
- Ambos implementan `ShouldBroadcast` + `ShouldDispatchAfterCommit` y se despachan desde las Actions de órdenes (crear y cambiar estado).

## Enmascarado (siempre en servidor)

- `App\Support\MaskEmail::mask('daniel@gmail.com')` → `d****@gmail.com` (primera letra + `****` + dominio). Local-part de 1 carácter → `*****@dominio`.
- Test obligatorio: el JSON del evento público **nunca** contiene el correo completo ni teléfono, dirección o montos.

## Frontend

- Cliente Echo configurado en un solo lugar (`resources/js/lib/echo.ts` o el hook oficial `@laravel/echo-react` si la documentación de Boost lo confirma).
- `/pantalla`: página sin autenticación, layout propio a pantalla completa, fuente grande, alto contraste, dos columnas ("En preparación" = pending+preparing, "Listas" = ready). Animaciones al entrar/cambiar/salir (CSS/`transition`; respetar `prefers-reduced-motion`).
- Carga inicial por props de Inertia (solo órdenes locales activas, ya con el payload enmascarado) y luego actualización por socket. Si el socket cae, reconectar y recargar props.
- Tablero y delivery: suscripción al canal privado y `router.reload({ only: [...] })` con debounce corto (≈300 ms) para ráfagas de eventos.

## Operación

- `composer dev` debe incluir `php artisan reverb:start`, la cola y Vite.
- Variables en `.env.example` documentadas (`REVERB_*`, `VITE_REVERB_*`).
