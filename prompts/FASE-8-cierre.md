# FASE 8 — Cierre: pruebas, calidad y limpieza

Lee `docs/MIGRACION.md` completo y el skill `pest-testing`.

## Tareas

1. **Auditoría contra el documento**: recorre `docs/MIGRACION.md` sección por sección y marca ✅/❌ cada punto con evidencia (archivo/test). Corrige lo faltante.
2. **Pruebas Pest completas** (órdenes, Policies por rol, bloqueo/suspensión, transiciones, broadcasting, IDOR, paridad enum PHP↔TS). Cobertura de todas las Actions.
3. **Calidad**: `vendor/bin/pint`, `pnpm run lint`, `pnpm run format`, `pnpm run types:check`, `php artisan test`. Cero errores y cero warnings relevantes.
4. **Limpieza**: dependencias sin uso (`pnpm` y `composer`), imports muertos, archivos huérfanos, rutas relativas `../`, textos en inglés, `console.log`, TODOs.
5. **Seguridad**: revisar que toda ruta tenga middleware y toda mutación pase por Policy; headers/rate limiting en login y en creación de órdenes de invitado (throttle para evitar spam).
6. **Documentación**: actualizar `README.md` de `quiosco-web` (requisitos, `.env`, `composer dev`, usuarios seed, cómo probar `/pantalla`).
7. **Reporte final**: lista de lo hecho, decisiones tomadas, deuda pendiente y siguientes pasos (p. ej. reactivar `routes/api.php` para la app móvil).

## Criterios de aceptación

`migrate:fresh --seed` + `composer dev` funcionan desde cero y todos los comandos de calidad pasan.
