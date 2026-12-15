---
name: orders-domain
description: Reglas de negocio de órdenes, roles, estados, código único, bloqueo/suspensión y teléfono en quiosco-web. Úsala al tocar cualquier cosa relacionada con órdenes, checkout, carrito, usuarios, roles o permisos.
---

# Dominio de órdenes — reglas obligatorias

Fuente completa: `docs/MIGRACION.md`. Este skill es el resumen operativo.

## Estados (`OrderStatusesEnum`)

`pending`, `preparing`, `ready`, `sent`, `complete`, `canceled`.

| Tipo                              | Flujo                                  |
| --------------------------------- | -------------------------------------- |
| Local (`home_delivery = false`)   | pending → preparing → ready → complete |
| Delivery (`home_delivery = true`) | pending → preparing → sent → complete  |
| Cancelar                          | solo desde `pending` o `preparing`     |

- La matriz vive en el enum: `allowedTransitions(bool $homeDelivery): array`.
- `UpdateOrderStatusAction` es el **único** lugar que cambia `status`. Rechaza saltos con `ValidationException`. Al pasar a `complete` fija `completed_at`.
- Solo admin y employee cambian estados.
- Un local nunca pasa por `sent`; un delivery nunca pasa por `ready`.

## Quién crea órdenes (`CreateOrderAction`)

| Actor                | Local | Delivery | Datos                                                                     |
| -------------------- | :---: | :------: | ------------------------------------------------------------------------- |
| Client               |  ✅   |    ✅    | `user_id`; delivery usa `user_address_id` propia y exige `phone` guardado |
| Invitado             |  ✅   |    ❌    | `customer_name` + `code`; `user_id` null                                  |
| Mostrador con cuenta |  ✅   |    ❌    | busca por correo; `user_id` + `created_by`                                |
| Mostrador sin cuenta |  ✅   |    ❌    | `customer_name` + `code` + `created_by`; `user_id` null                   |

- `CreateOrderAction` **rechaza** `home_delivery = true` si no hay usuario o si lo crea el mostrador.
- Cuentas con `blocked_at` o con `suspended_until` en el futuro no pueden crear órdenes.
- Se congela `unit_price` (centavos) por cada ítem; `total` = suma en centavos calculada en servidor, nunca recibida del cliente.
- Los ítems apuntan a `product_variant_id`. Una variante `available = false` no se puede ordenar.

## Código único (`GenerateOrderCodeAction`)

- 6 caracteres, mayúsculas, alfabeto `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (sin 0/O/1/I).
- Solo para órdenes **sin cuenta**. Único en BD (índice unique); reintentar ante colisión dentro de la transacción.

## Roles (`RolesEnum`: admin, employee, client)

- Admin: todo. Employee: ver todas las órdenes, mostrador, delivery, cambiar estados. Client: sus órdenes y direcciones. Invitado: solo crear orden local y ver pantalla pública.
- Employee **no** gestiona productos, categorías ni usuarios.

## Usuarios

- `blocked_at`: bloqueo indefinido. `suspended_until` + `suspension_reason`: suspensión temporal que expira sola (se evalúa por fecha, sin jobs).
- Helper en el modelo: `isBlocked()`, `isSuspended()`, `isActive()`.
- Admin no puede bloquearse/suspenderse a sí mismo ni a otro admin (`UserPolicy`).
- El middleware `EnsureUserIsActive` cierra la sesión y redirige a login con el motivo. Debe cubrir login con contraseña y con passkey.
- `phone` nullable; se edita en Ajustes → Perfil; el empleado lo ve en las órdenes (obligatorio visualmente en delivery).

## Pantalla pública (datos permitidos)

- Solo `home_delivery = false`. Con cuenta: nombre completo + correo enmascarado. Sin cuenta: código.
- Prohibido emitir: teléfono, dirección, montos, correo completo, órdenes de delivery.
