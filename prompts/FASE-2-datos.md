# FASE 2 — Datos: migraciones, modelos, factories y seeders

Lee `docs/MIGRACION.md` §5 y el skill `laravel-backend`. Trabaja solo en `quiosco-web/`.

## Objetivo

Esquema final completo y modelos listos. No hay datos previos: se **editan las migraciones existentes** y se reconstruye con `migrate:fresh --seed`.

## Tareas

1. **Migraciones** (editar, no crear parches):
    - `users`: agregar `phone` (string 20, nullable), `blocked_at` (timestamp nullable), `suspended_until` (timestamp nullable), `suspension_reason` (string 255 nullable).
    - `orders`: agregar `code` (string 6, nullable, **unique**); `status` string compatible con el enum (incluye `ready`). Revisar índices en `status`, `home_delivery`, `created_at`.
    - Revisar las 4 migraciones pendientes (`user_addresses`, `orders`, `orders_products`, `orders_addresses`) y dejarlas coherentes. Si `orders_addresses` es redundante con `orders.user_address_id`, **pregunta** antes de eliminarla.
2. **Modelos** (atributos `#[Fillable]`, `#[Table]`, `casts()` como método, relaciones con tipo de retorno):
    - `Order`: fillable, casts (`status` → enum, `home_delivery` bool, `completed_at` datetime, `total` int), relaciones `user()`, `createdBy()`, `address()`, `items()`/`products()`; scope `local()`, `delivery()`, `active()`.
    - `OrderProduct`: fillable, relaciones `order()` y `variant()`.
    - `UserAddress`: fillable, casts de `lat`/`lng` a float, `SoftDeletes` si la migración lo tiene, relación `user()`.
    - Relaciones faltantes: `ProductCategory::products()`, `ProductVariant::product()`, `User::orders()`, `User::addresses()`.
    - `User`: corregir PHPDoc (`role` en vez de `admin`), agregar `isBlocked()`, `isSuspended()`, `isActive()`, casts de las nuevas columnas.
3. **Factories**: `User` con estados `admin()`, `employee()`, `client()`, `blocked()`, `suspended()`; `Order`, `OrderProduct`, `UserAddress`, `Product`, `ProductVariant`, `ProductCategory`.
4. **Seeders**: usuarios `admin@quiosco.test`, `employee@quiosco.test`, `client@quiosco.test` (contraseña `password`, solo desarrollo); categorías, 12–20 productos con variantes (algunos `with_variants`), órdenes de ejemplo en todos los estados, locales y delivery, con y sin cuenta.

## Criterios de aceptación

- `php artisan migrate:fresh --seed` termina sin errores.
- Tests unitarios de relaciones y de `isBlocked/isSuspended/isActive` (incluida la expiración de suspensión con `travel()`).
- `php artisan test`, `vendor/bin/pint --test` y `pnpm run types:check` pasan.

## No hacer

Actions, controladores, Policies ni pantallas.
