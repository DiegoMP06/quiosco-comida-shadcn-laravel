# Migración quiosco-comida (v12) → quiosco-web (v13): resumen final

> **Estado:** ✅ **Migración completada (100%).** Todas las fases (1–8) fueron finalizadas y `quiosco-web` opera como proyecto independiente. Este documento permanece como referencia de arquitectura y reglas de negocio.

## 1. Stack y UI

- Laravel 13, Inertia v3, React 19, TypeScript, shadcn/ui + Radix, Tailwind v4, pnpm.
- Iconos solo **Lucide**; notificaciones solo **Sonner**.
- `AlertDialog`, `DropdownMenu`, `Dialog`, `Calendar` y `Popover` de shadcn reemplazan `sweetalert2`, `@headlessui/react` y `react-date-picker`.
- Se eliminan: `@heroicons/react`, `react-toastify`, `swr`, `@tanstack/react-query`, `laravel/sail`, `package-lock.json`, binarios Linux opcionales y el `components.json` viejo de la v12 (no copiarlo).
- Carrito con Zustand + persistencia.
- Alcance: solo web. `quiosco-app` y `routes/api.php` quedan fuera.

## 2. Idioma

- Frontend: textos fijos en español dentro de los componentes, sin sistema de traducción en React.
- Backend: `lang/es/` (`validation.php`, `auth.php`, `passwords.php`, `pagination.php`) y `lang/es.json`.

## 3. Forma de codificar

- Estilo v13: Form Requests, Enums, atributos de modelo (`#[Fillable]`, `#[Table]`…), `HandleMedia`, `DB::transaction`.
- Lógica de negocio en **Actions**: `CreateOrderAction`, `UpdateOrderStatusAction`, `GenerateOrderCodeAction`, `SuspendUserAction`, `BlockUserAction`, `UpdateUserRoleAction` (y sus inversas).
- Controladores invokables para acciones puntuales; resource controllers para CRUDs.
- Formularios: `react-hook-form` + validación en tiempo real; complejos con el componente `Form` de shadcn; errores del servidor con `setError`.
- Compartidos: `PageHeader`, `ConfirmDialog`, `DataPagination`, `EmptyState`, `OrderCard`, `StatusBadge`, `MaskedEmail`.
- Un solo helper de dinero (centavos) y un Enum de estados compartido PHP ↔ TypeScript.
- Sin React Query: datos por props de Inertia, mutaciones con `router`.

## 4. Roles y permisos

| Capacidad                              | Admin | Employee | Client | Invitado |
| -------------------------------------- | :---: | :------: | :----: | :------: |
| Productos y categorías (CRUD)          |  ✅   |    ❌    |   ❌   |    ❌    |
| Usuarios (bloquear / suspender / rol)  |  ✅   |    ❌    |   ❌   |    ❌    |
| Ver todas las órdenes                  |  ✅   |    ✅    |   ❌   |    ❌    |
| Crear orden de mostrador (solo local)  |  ✅   |    ✅    |   ❌   |    ❌    |
| Ver delivery y cambiar estados         |  ✅   |    ✅    |   ❌   |    ❌    |
| Crear orden propia (local o delivery)  |  ❌   |    ❌    |   ✅   |    ❌    |
| Crear orden solo para consumo en local |  ❌   |    ❌    |   ✅   |    ✅    |
| Ver sus órdenes y direcciones          |  ❌   |    ❌    |   ✅   |    ❌    |
| Ver pantalla pública en vivo           |  ✅   |    ✅    |   ✅   |    ✅    |

- Policies: `UserAddress`, `Order`, `Product`, `ProductCategory`, `User` (corrige el IDOR de la v12).
- Un admin no puede bloquearse/suspenderse ni cambiar su propio rol o el de otro admin; la gestión de roles solo alterna entre `employee` y `client`.
- Invitado: validado en UI **y** backend (`CreateOrderAction` rechaza `home_delivery` sin usuario).

## 5. Base de datos

Sin datos previos: se **editan las migraciones existentes** y se usa `migrate:fresh --seed`. No hay comando v12→v13.

- `users`: `blocked_at`, `suspended_until`, `suspension_reason`, `phone` (todas nullable).
- `orders`: `code` (único, nullable, 6 chars, solo órdenes sin cuenta) y estado `ready` en `OrderStatusesEnum`.
- Completar modelos `Order`, `OrderProduct`, `UserAddress` y relaciones `ProductCategory::products()`, `ProductVariant::product()`, `User::orders()`, `User::addresses()`.
- Seeders: un usuario por rol, categorías, productos con variantes, órdenes de ejemplo.
- Dinero siempre en **centavos** (unsigned int).

## 6. Usuarios: bloqueo, suspensión, teléfono

- Bloqueo: indefinido hasta que el admin lo quite. Suspensión: hasta `suspended_until`, motivo opcional, se levanta sola al vencer.
- Middleware cierra sesión y rechaza login (contraseña **y** passkey), mostrando el motivo si existe.
- Teléfono: se pide en **Ajustes → Perfil** (no al registrarse), validado en el Form Request del perfil. Se muestra al empleado en las órdenes, sobre todo delivery.

## 7. Órdenes

Estados: `pending`, `preparing`, `ready`, `sent`, `complete`, `canceled`.

- Local: `pending → preparing → ready → complete`.
- Delivery: `pending → preparing → sent → complete`.
- Cancelar solo desde `pending` o `preparing`. Sin saltos; lo valida `UpdateOrderStatusAction`. Admin y employee cambian estados.

Quién crea órdenes:

- Cliente con cuenta: local o delivery (direcciones guardadas).
- Invitado: nombre + código único, solo local.
- Mostrador (employee/admin), solo local: (1) con cuenta → correo, se busca al usuario, `user_id` + `created_by`; (2) sin cuenta → solo nombre, `customer_name`, `code`, `user_id` null, `created_by`.

Código: 6 caracteres alfanuméricos en mayúsculas, sin `0/O/1/I` (ej. `K7M2QX`), sin colisiones.

## 8. Tiempo real (Reverb)

- Canal privado `orders.admin` (admin y employee): tablero y cola de delivery con `router.reload({ only: [...] })`.
- Canal público `orders.display`: eventos separados, payload mínimo.
    - Solo órdenes de consumo en local; **nunca** datos de delivery.
    - Con cuenta: nombre completo + correo **enmascarado en el servidor** (`d****@gmail.com`). Sin cuenta: el código.
- Pantalla pública `/pantalla`: sin login, para TV; columnas "En preparación" (`pending`, `preparing`) y "Listas" (`ready`); animaciones al cambiar de estado.
- `composer dev` levanta `reverb:start`, cola y Vite.

## 9. Pantallas

- Cliente/invitado: quiosco y carrito, resumen/checkout, direcciones con Leaflet, mis pedidos.
- Employee/admin: checkout de mostrador, tablero, cola de delivery, historial por fecha.
- Solo admin: gestión de usuarios.
- Otras: pantalla pública, teléfono en Ajustes, auth y ajustes del starter kit en español.

## 10. Supuestos añadidos (confirmar o cambiar)

1. Delivery exige que el cliente tenga teléfono guardado (si no, el checkout lo redirige a Ajustes → Perfil), porque el empleado lo necesita.
2. El invitado ve una pantalla de confirmación con su código al crear la orden (y se guarda en la sesión para no perderlo).
3. En la pantalla pública, las órdenes `complete`/`canceled` desaparecen; `ready` permanece hasta pasar a `complete`.
4. Cuentas bloqueadas/suspendidas no pueden crear órdenes aunque conserven sesión.
