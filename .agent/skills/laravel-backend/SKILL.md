---
name: laravel-backend
description: Convenciones de backend para quiosco-web (Laravel 13). Úsala al crear o editar controladores, Actions, Form Requests, modelos, enums, policies, middleware, migraciones o seeders.
---

# Backend Laravel 13 — convenciones de quiosco-web

## Estructura

- `app/Actions/<Dominio>/` → lógica de negocio. Una clase por acción, método público `handle(...)`, sin dependencias de `Request`. Ej.: `app/Actions/Orders/CreateOrderAction.php`.
- `app/Http/Controllers/<Rol|Dominio>/` → delgados: autorizar → validar (Form Request) → llamar Action → responder.
- `app/Http/Requests/<Dominio>/` → un Form Request por operación, con `authorize()` y `rules()` en arrays, y `messages()` solo si el mensaje por defecto de `lang/es` no basta.
- `app/Enums/<Dominio>/` → backed enums (`string`). Métodos de dominio dentro del enum (`label()`, `allowedTransitions()`).
- `app/Policies/` → una por modelo, registrada por auto-descubrimiento.
- `app/Models/<Dominio>/` → usar atributos `#[Fillable]`, `#[Hidden]`, `#[Table]`; `casts()` como método; relaciones con tipo de retorno (`: BelongsTo`, `: HasMany`).

## Controladores

- Acción puntual → controlador **invokable** (`__invoke`).
- CRUD → resource controller.
- Después de mutar, `redirect()` con flash o `back()`. Nada de lógica en el controlador más allá de orquestar.

## Actions

- Envuelven en `DB::transaction` todo lo que toque más de una tabla.
- Lanzan excepciones de dominio o `ValidationException` con mensajes en español; nunca devuelven arrays de error.
- Los eventos de broadcast se despachan **después del commit** (`ShouldDispatchAfterCommit`).

## Autorización

- Rutas agrupadas con middleware de rol (`role:admin`, `role:admin,employee`, `role:client`).
- Policies para decidir sobre instancias (`UserAddress` solo del dueño, `Order` según rol, etc.).
- Siempre `$this->authorize()` en el controlador. Un test por cada Policy.

## Modelos y datos

- Dinero: columnas `unsignedInteger` en centavos. Nunca `float`.
- Migraciones: se editan las existentes (no hay datos). Después `php artisan migrate:fresh --seed`.
- Factories y seeders siempre actualizados con cada cambio de esquema.

## Estilo

- `declare(strict_types=1);` en clases nuevas. Tipos de parámetros y retorno siempre.
- Formatear con Pint (`vendor/bin/pint`) antes de terminar.
- Mensajes al usuario en español; usar `lang/es` y `__()` cuando exista llave, texto directo si es específico del dominio.

## Anti-patrones (no hacer)

- `$request->validate()` inline en controladores de dominio.
- IDs de estado hardcodeados.
- Controladores con más de ~40 líneas por método.
- Consultar `Auth::user()` dentro de una Action (recibir el usuario como parámetro).
