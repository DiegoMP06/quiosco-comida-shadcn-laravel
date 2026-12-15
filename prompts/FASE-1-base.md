# FASE 1 — Base: dependencias, idioma, helpers y componentes compartidos

Lee primero `docs/MIGRACION.md` y los skills `laravel-backend` e `inertia-react-frontend`. Trabaja solo en `quiosco-web/`.

## Objetivo

Dejar el proyecto limpio y con la base común lista para construir encima.

## Tareas

1. **Limpieza de dependencias** (pnpm/composer, dentro de `quiosco-web`):
    - Eliminar si existen: `@heroicons/react`, `react-toastify`, `swr`, `@tanstack/react-query`, `sweetalert2`, `@headlessui/react`, `react-date-picker`, `react-calendar`, `laravel/sail`, `package-lock.json`, binarios Linux opcionales (`@rollup/rollup-linux-x64-gnu`, `@tailwindcss/oxide-linux-x64-gnu`, `lightningcss-linux-x64-gnu`).
    - Confirmar que existe un único `components.json` válido para Tailwind v4 (no copiar el de la v12).
    - Mantener `leaflet`, `react-leaflet`, `zustand`, `react-hook-form`, `zod`, `sonner`, `lucide-react`.
2. **Reverb + Echo**: instalar broadcasting con Reverb siguiendo la documentación de Laravel 13 (consulta `search-docs`). Configurar `.env.example`, cliente Echo en `resources/js/lib/` y actualizar el script `dev` de `composer.json` para levantar `reverb:start`, cola y Vite. No crear canales ni eventos todavía.
3. **Idioma**:
    - Configurar `APP_LOCALE=es`, `APP_FALLBACK_LOCALE=es`, `APP_FAKER_LOCALE=es_MX`.
    - Crear `lang/es/` (`validation.php`, `auth.php`, `passwords.php`, `pagination.php`) y `lang/es.json`. Si `laravel-lang/lang` es compatible con Laravel 13, úsalo; si no, créalos a mano completos.
    - Traducir al español todos los textos fijos de las pantallas de auth y ajustes del starter kit (login, registro, 2FA, passkeys, reset de contraseña, perfil, seguridad, apariencia). Sin sistema de traducción en React.
4. **Dinero**: crear `resources/js/lib/money.ts` (`toCents`, `fromCents`, `formatMoney` en MXN/es-MX) y reemplazar los helpers sueltos existentes. En PHP, agregar un helper mínimo solo si hace falta.
5. **Enums compartidos**: crear/ajustar `OrderStatusesEnum` (agregar `ready`; casos: pending, preparing, ready, sent, complete, canceled) con `label()` en español, y `resources/js/enums/order-status.ts` con los mismos valores y etiquetas. Verificar `RolesEnum` (admin, employee, client).
6. **Componentes compartidos** en `resources/js/components/app/` sobre shadcn: `PageHeader`, `ConfirmDialog` (AlertDialog), `DataPagination`, `EmptyState`, `StatusBadge` (colores por estado), `MaskedEmail`. `OrderCard` queda como esqueleto tipado (se completa en fases posteriores).
7. Instalar con la CLI de shadcn los componentes que falten (`alert-dialog`, `calendar`, `popover`, `badge`, `skeleton`, etc.) según se necesiten.

## Criterios de aceptación

- `pnpm install` limpio, sin paquetes de la lista de eliminados en `package.json` ni en el código (`grep` de imports).
- No quedan textos en inglés visibles en auth/ajustes.
- `pnpm run types:check`, `pnpm run lint:check` y `php artisan test` pasan.
- `composer dev` arranca servidor, cola, Reverb y Vite sin errores.

## No hacer

Modelos, migraciones de órdenes, controladores nuevos ni pantallas de negocio (son fases siguientes).
