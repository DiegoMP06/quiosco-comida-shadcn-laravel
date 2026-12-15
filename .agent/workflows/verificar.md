---
description: Ejecuta toda la verificación de calidad de quiosco-web y reporta resultados
---

Trabaja en la raíz del proyecto (`quiosco-web`). Ejecuta en orden y no te detengas en el primer fallo; reúne todos los resultados:

1. `vendor/bin/pint --test`
2. `pnpm run check`
3. `pnpm run types:check`
4. `php artisan test --compact`
5. Revisión estática rápida:
    - Imports de paquetes prohibidos: `@heroicons`, `react-toastify`, `swr`, `@tanstack/react-query`, `sweetalert2`, `@headlessui`, `react-date-picker`.
    - Rutas relativas `../` en `resources/js`.
    - `console.log`, `dd(`, `dump(` olvidados.
    - Números mágicos de estado (`order_status_id`, comparaciones con enteros de estado).
    - Rutas sin middleware de rol (revisar `php artisan route:list`).

Si algo falla, corrígelo y repite. Al final entrega una tabla ✅/❌ por cada paso con el detalle de lo corregido.
