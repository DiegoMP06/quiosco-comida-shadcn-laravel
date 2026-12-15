# Reporte de Auditoría Técnica: Estado de la Migración a Laravel 13 y Nueva UI

> **Nota histórica:** Este reporte corresponde a la **auditoría inicial previa al plan de migración** (estado base ~35%-40%).  
> **Estado actual:** ✅ **Migración completada al 100%.** Consulta [`README.md`](../../README.md) y [`docs/MIGRACION.md`](../MIGRACION.md) para la documentación vigente de `quiosco-web`.

**Proyecto Objetivo:** `quiosco-web`  
**Proyecto Base (v12):** `quiosco-comida` (referencia histórica)  
**Fecha de Auditoría Inicial:** 19 de noviembre de 2026  
**Auditor:** Arquitecto Senior de Migración (Auditoría de Solo Lectura)

---

## 1. Resumen Ejecutivo: Estado de la Migración (~35% - 40%)

El proyecto se encuentra en una fase de **transición arquitectónica parcial**. Se ha completado la modernización de la infraestructura técnica base, pero la totalidad del dominio de negocio transaccional (quiosco, pedidos, direcciones y tableros en tiempo real) aún no ha sido trasladada ni implementada en la nueva versión.

```
[ Infraestructura & Tooling ] ████████████████████ 100% (Laravel 13.42, Vite Plus, Fortify, MediaLibrary)
[ Componentes Base de UI     ] ████████████████████ 100% (shadcn/ui + Radix + Tailwind v4 + Sonner)
[ Autenticación & Settings   ] ██████████████████░░  90% (Passkeys, 2FA, Perfil; 1 error de tipado menor)
[ Catálogo Admin (Prod/Cat)  ] █████████████████░░░  85% (CRUDs con FormRequests, Recursos, Variantes)
[ Esquema de Base de Datos   ] █████████░░░░░░░░░░░  45% (Tablas base listas; 4 migraciones de órdenes pendientes)
[ Dominio Quiosco & Cliente  ] ░░░░░░░░░░░░░░░░░░░░   0% (Sin vistas, rutas ni controladores)
[ Gestión de Pedidos & Envíos] ░░░░░░░░░░░░░░░░░░░░   0% (Sin tableros admin, polling ni estados)
---------------------------------------------------------------------------------------------------------
PROGRESO GENERAL ESTIMADO    : ~35% - 40%
```

### ¿Por qué ese porcentaje?

1. **Lo que está 100% terminado y operativo:** El núcleo del framework ya corre exitosamente en **Laravel 13.42.0** con **PHP 8.5.4**, **Inertia.js v3**, **Vite Plus**, **Tailwind CSS v4**, autenticación avanzada con **Laravel Fortify** (2FA y Passkeys WebAuthn) y un catálogo completo de componentes atómicos **shadcn/ui** basados en **Radix UI**.
2. **Lo que está en progreso (~85%):** El módulo administrativo de Categorías y Productos. Se adaptó a un modelo de variantes (`ProductVariant`) con imágenes gestionadas por **Spatie Media Library**.
3. **Lo que falta por completo (0% migrado):** Todo el flujo comercial del cliente (Quiosco interactivo, Carrito de compra, Resumen de orden, Selección y creación de domicilios con mapas Leaflet, Historial de pedidos) y la consola de despacho del administrador (Tablero Kanban de órdenes pendientes, cola de envíos a domicilio en tiempo real y filtro histórico de pedidos por fecha).

---

## 2. Cambios de Base de Datos (v12 → v13)

La reestructuración de la base de datos abandona decisiones monolíticas de la v12 e introduce normalización y capacidades avanzadas. A continuación se presenta la matriz detallada de diferencias:

| Tabla / Entidad                                              | Estado v12 (`quiosco-comida`)                                                                                                                                                       | Estado v13 (`quiosco-web`)                                                                                                                                                                                                                                                                       |       Tipo de Cambio       | Impacto / Riesgo de Migración de Datos                                                                                                                                                                                         |
| :----------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`users`**                                                  | `admin` (boolean, default 0).                                                                                                                                                       | `admin` eliminado.<br>`role` (string, default 'client').<br>Columnas 2FA agregadas (`two_factor_secret`, etc.).                                                                                                                                                                                  | **Estructural / Breaking** | **Alto:** Los usuarios existentes con `admin = true` deben migrarse a `role = 'admin'` y los de `admin = false` a `role = 'client'`. Si se descarta la columna sin mapear, se pierden los permisos de administrador.           |
| **`passkeys`**                                               | No existía.                                                                                                                                                                         | Tabla nueva para credenciales biométricas WebAuthn.                                                                                                                                                                                                                                              |         **Nueva**          | Sin impacto en datos previos.                                                                                                                                                                                                  |
| **`media`**                                                  | No existía (se guardaban nombres de archivo en `products.image`).                                                                                                                   | Tabla polimórfica de **Spatie Media Library**.                                                                                                                                                                                                                                                   |    **Nueva / Breaking**    | **Crítico:** Las imágenes de la v12 (`storage/app/products/*`) quedarán huérfanas si no se ejecuta un script que inserte los registros correspondientes en la tabla `media`.                                                   |
| **`product_categories`**                                     | `id`, `name`, `icon`, timestamps.                                                                                                                                                   | `id`, `name`, `icon`, timestamps.                                                                                                                                                                                                                                                                |      **Sin cambios**       | Totalmente compatible. Los strings de icono pueden migrarse directamente.                                                                                                                                                      |
| **`products`**                                               | `price` (decimal).<br>`image` (string).<br>`available` (boolean).<br>`product_category_id` (not null, cascade).                                                                     | `price` **ELIMINADO**.<br>`image` **ELIMINADO**.<br>`with_variants` (boolean, default false).<br>`product_category_id` (nullable, nullOnDelete).<br>`softDeletes` agregado.                                                                                                                      | **Destructivo / Breaking** | **Crítico:** Al eliminarse `price` e `image` de `products`, cada producto de la v12 requiere obligatoriamente que se le genere al menos un `product_variants` con su precio original y se transfiera la imagen a `media`.      |
| **`product_variants`**                                       | No existía.                                                                                                                                                                         | `id`, `product_id`, `name`, `price` (unsigned integer en **centavos**), `available`, `softDeletes`, timestamps.                                                                                                                                                                                  |         **Nueva**          | Nueva entidad obligatoria para alojar el precio de los productos.                                                                                                                                                              |
| **`orders`**                                                 | `total` (decimal en pesos).<br>`order_status_id` (foreignId).<br>`delivery_time` (int).<br>`home_delivery` (bool).<br>`completed_at` (timestamp).<br>`user_id` (not null, cascade). | `total` (unsigned int en **centavos**).<br>`status` (string Enum: 'pending', etc.).<br>`order_status_id` **ELIMINADO**.<br>`customer_name` (string, nullable).<br>`created_by` (foreignId `users`, nullable).<br>`user_address_id` (foreignId, nullable).<br>`user_id` (nullable, nullOnDelete). | **Destructivo / Breaking** | **Crítico:**<br>1. Cambio de unidad monetaria: `total = total * 100`.<br>2. Mapeo de estados: de IDs numéricos (1..5) a strings ('pending', 'canceled', 'preparing', 'sent', 'complete').                                      |
| **`order_statuses`**                                         | Tabla física con 5 registros predefinidos.                                                                                                                                          | **ELIMINADA**. Reemplazada por el enum PHP nativo `App\Enums\Orders\OrderStatusesEnum`.                                                                                                                                                                                                          |       **Eliminada**        | La tabla se descarta en v13; los datos históricos deben traducirse al enum de texto en la tabla `orders`.                                                                                                                      |
| **`order_products`**<br>_(renombrada a `orders_products`)_   | `order_id`, `product_id`, `quantity`.                                                                                                                                               | Renombrada a `orders_products`.<br>`product_id` **ELIMINADO**.<br>`product_variant_id` (foreignId, nullable).<br>`unit_price` (unsigned int en centavos).                                                                                                                                        | **Destructivo / Breaking** | **Crítico:** En v12 los ítems apuntaban al producto directo. En v13 apuntan a `product_variants`. Para migrar órdenes viejas, cada ítem debe resolverse a la variante correspondiente del producto y congelar su `unit_price`. |
| **`order_addresses`**<br>_(renombrada a `orders_addresses`)_ | `order_id`, `user_address_id`.                                                                                                                                                      | Renombrada a `orders_addresses`. Además, `orders` ahora tiene su propia columna `user_address_id`.                                                                                                                                                                                               |       **Renombrada**       | Cambio de convención plural. Puede migrarse fácilmente con `INSERT INTO orders_addresses SELECT ... FROM order_addresses`.                                                                                                     |
| **`user_addresses`**                                         | `id`, `name`, `number`, `street`, `colony`, `city`, `zip`, `lat`, `lng`, `description`, `user_id`.                                                                                  | `zip` ahora es `nullable`.<br>`description` cambió de `longText` a `text`.<br>`softDeletes` agregado.                                                                                                                                                                                            |       **Compatible**       | Los datos son 100% compatibles sin pérdida de información.                                                                                                                                                                     |

---

## 3. Estado de Modelos y Backend

### 3.1. Modelos de Eloquent en `quiosco-web`

Los modelos se han reorganizado bajo subdirectorios temáticos (`Products/`, `Orders/`, `Client/`), adoptando atributos nativos de PHP 8 (`#[Fillable]`, `#[Hidden]`, `#[Table]`). No obstante, varios de ellos están incompletos:

- **`App\Models\User`:**
    - ✅ Implementa `MustVerifyEmail`, `PasskeyUser`, `TwoFactorAuthenticatable`.
    - ✅ Métodos de conveniencia: `isAdmin()`, `isEmployee()`, `isClient()` conectados a `RolesEnum`.
    - ⚠️ **Inconsistencia:** El bloque PHPDoc superior aún declara `@property bool $admin`, cuando la columna real en la base de datos es `role`.
    - ❌ **Faltante:** No tiene declaradas las relaciones `orders()` ni `addresses()` que tenía en la v12.
- **`App\Models\Products\Product`:**
    - ✅ Integra Spatie Media Library (`HasMedia`, `InteractsWithMedia`) con conversiones `"card"` (500x600 webp) y `"thumb"` (120x120 webp).
    - ✅ Relaciones definidas: `variants(): HasMany` y `category(): BelongsTo`.
    - ✅ Soporte para `SoftDeletes`.
- **`App\Models\Products\ProductVariant`:**
    - ✅ `#[Fillable(["name", "available", "price", "product_id"])]` y `SoftDeletes`.
    - ❌ **Faltante:** Carece de la relación inversa `product(): BelongsTo`.
- **`App\Models\Products\ProductCategory`:**
    - ✅ `#[Fillable(['name', 'icon'])]`.
    - ❌ **Faltante:** Carece de la relación `products(): HasMany`.
- **`App\Models\Orders\Order`:**
    - ⚠️ **Cascarón Incompleto:** Solo tiene definidos los casts (`status` a `OrderStatusesEnum`, `home_delivery` a boolean, `completed_at` a datetime).
    - ❌ **Faltante:** Carece de `$fillable`, y de las relaciones `user()`, `products()`, `address()`, `createdBy()`.
- **`App\Models\Orders\OrderProduct`:**
    - ⚠️ **Cascarón Vacío:** Solo tiene `#[Table("orders_products")]` y el cuerpo `//`. Sin `$fillable` ni relaciones.
- **`App\Models\Client\UserAddress`:**
    - ⚠️ **Cascarón Vacío:** Clase vacía `//`. Sin `$fillable`, sin casts de coordenadas `lat`/`lng` ni relación con `User`.

### 3.2. Controladores y Lógica de Negocio

- **Admin Productos (`ProductController`):**
    - Completamente modernizado. Implementa transacciones de base de datos (`DB::transaction`), manejo automático de imágenes con `HandleMedia`, gestión dinámica de colecciones de variantes y paginación con filtros `search`, `category` y `available`.
- **Admin Categorías (`ProductCategoryController`):**
    - Implementa CRUD completo con subida y reemplazo de iconos en disco público.
- **Cambio de Estado (`ToggleProductStatusController`):**
    - Controlador invokable para alternar disponibilidad con método `PATCH`.
- **Controladores Ausentes (Pendientes 100%):**
    - `KioskController`, `OrderSummaryController`, `OrderController`, `UserAddressController`, `ClientDashboardController`, `AdminOrdersController`, `DeliveryOrdersController`, `DeliveryTimeOrderController`.

---

## 4. Estado de la Capa de UI por Página y Componente

Se evaluó la totalidad de las vistas y componentes de `quiosco-web` para determinar el grado de adopción de la nueva librería visual (**shadcn/ui + Tailwind v4 + Sonner + Lucide**):

| Módulo / Página                | Archivo en `quiosco-web`                     |           Estado            | Librería UI en Uso            | Observaciones y Brechas                                                                                                                        |
| :----------------------------- | :------------------------------------------- | :-------------------------: | :---------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| **Auth: Login**                | `pages/auth/login.tsx`                       |         **Migrado**         | shadcn/ui + Radix + Wayfinder | Usa nuevo componente `<Form>` de Inertia v3, inputs shadcn, Passkeys y Lucide.                                                                 |
| **Auth: Registro**             | `pages/auth/register.tsx`                    |         **Migrado**         | shadcn/ui + Radix             | Formulario adaptado a los componentes base.                                                                                                    |
| **Auth: Password Reset / 2FA** | `pages/auth/*.tsx`                           |         **Migrado**         | shadcn/ui + Radix + OTP Input | Implementa `input-otp` para códigos de autenticación de dos factores.                                                                          |
| **Settings: Perfil**           | `pages/settings/profile.tsx`                 |         **Migrado**         | shadcn/ui + Radix             | Actualización de nombre y correo con validación.                                                                                               |
| **Settings: Seguridad**        | `pages/settings/security.tsx`                |    **Mezclado / Error**     | shadcn/ui                     | **Error de compilación TypeScript:** Import roto en L10 hacia `@/components/manage-passkeys` (debe ser `@/components/app/manage-passkeys`).    |
| **Settings: Apariencia**       | `pages/settings/appearance.tsx`              |         **Migrado**         | shadcn/ui + next-themes       | Soporte nativo para modo oscuro/claro con tabs.                                                                                                |
| **Admin: Lista Categorías**    | `pages/admin/categories/categories.tsx`      |         **Migrado**         | shadcn/ui + Lucide            | Tablas y tarjetas con componentes shadcn.                                                                                                      |
| **Admin: Crear Categoría**     | `pages/admin/categories/create=category.tsx` |     **Migrado / Typo**      | shadcn/ui + Sonner            | **Inconsistencia de nombrado:** El archivo contiene un `=` en el nombre (`create=category.tsx`). Funciona pero rompe la convención kebab-case. |
| **Admin: Editar Categoría**    | `pages/admin/categories/update-category.tsx` |         **Migrado**         | shadcn/ui + Sonner            | Edición y reemplazo de iconos operativos.                                                                                                      |
| **Admin: Lista Productos**     | `pages/admin/products/products.tsx`          |         **Migrado**         | shadcn/ui + Radix + Lucide    | Filtros por búsqueda, categoría y disponibilidad; grid responsivo.                                                                             |
| **Admin: Crear Producto**      | `pages/admin/products/create-product.tsx`    |         **Migrado**         | shadcn/ui + Sonner            | Utiliza `react-hook-form` + `sonner` (`toast.success/error`) y formulario dinámico de variantes.                                               |
| **Admin: Editar Producto**     | `pages/admin/products/update-product.tsx`    |         **Migrado**         | shadcn/ui + Sonner            | Sincronización de variantes y previsualización de media.                                                                                       |
| **Admin: Tablero Principal**   | `pages/admin/admin.tsx`                      | **Pendiente / Placeholder** | N/A                           | Vista vacía que actúa como placeholder del dashboard.                                                                                          |
| **Admin: Tablero de Pedidos**  | _No existe_ (v12: `AdminDashboardView.tsx`)  |        **Pendiente**        | N/A                           | Falta implementar el tablero de pedidos en tiempo real.                                                                                        |
| **Admin: Envíos a Domicilio**  | _No existe_ (v12: `DeliveryOrdersView.tsx`)  |        **Pendiente**        | N/A                           | Falta implementar la cola de pedidos para delivery.                                                                                            |
| **Admin: Historial por Fecha** | _No existe_ (v12: `AdminOrdersView.tsx`)     |        **Pendiente**        | N/A                           | Falta implementar el selector de calendario (`react-date-picker`) con la nueva UI de shadcn (`Calendar` / `Popover`).                          |
| **Cliente: Quiosco Catálogo**  | _No existe_ (v12: `KioskView.tsx`)           |        **Pendiente**        | N/A                           | Falta la interfaz interactiva de selección de productos y modal de agregación al carrito.                                                      |
| **Cliente: Resumen de Orden**  | _No existe_ (v12: `OrderSummaryView.tsx`)    |        **Pendiente**        | N/A                           | Falta la pantalla de checkout, cálculo de totales y selección de tipo de entrega.                                                              |
| **Cliente: Direcciones**       | _No existe_ (v12: `AddressesView.tsx`, etc.) |        **Pendiente**        | N/A                           | Faltan las vistas de creación/edición de direcciones y el mapa interactivo de Leaflet.                                                         |
| **Cliente: Mis Pedidos**       | _No existe_ (v12: `ClientDashboardView.tsx`) |        **Pendiente**        | N/A                           | Falta el historial de órdenes del cliente.                                                                                                     |

---

## 5. Desalineaciones Backend - Frontend

1. **Persistencia de Formularios (Divergencia entre Auth y Negocio):**
    - Los formularios de Autenticación (`login.tsx`, `register.tsx`) usan el componente nativo `<Form>` de Inertia v3 con Wayfinder (`{...store.form()}`).
    - Los formularios de Productos (`create-product-form.tsx`, `update-product-form.tsx`) usan `react-hook-form` (`useForm`, `FormProvider`) despachando peticiones con `router.post(products.store(), FD)`.
    - Ambos esquemas coexisten actualmente. Aunque son funcionales, representan dos filosofías de manejo de estado en la misma aplicación.
2. **Typo en Endpoint y Archivo de Categorías:**
    - Archivo físico: `resources/js/pages/admin/categories/create=category.tsx`.
    - Controlador: `ProductCategoryController@create` retorna `inertia("admin/categories/create=category")`.
    - El caracter `=` es propenso a errores en sistemas de archivos Unix/CI y debe normalizarse a `create-category.tsx`.
3. **Desalineación de Monedas en Tipos:**
    - En `resources/js/types/products/products.ts`, el precio de las variantes se modela como `number`. El helper `formatCurrencyToBackend` lo multiplica por 100 antes de enviarlo. El frontend que consuma las órdenes debe asegurarse de llamar a `formatCurrencyFromBackend` para no mostrar precios inflados x100.
4. **Ausencia de Rutas de API para la App Móvil:**
    - En `quiosco-comida` (v12) existía `routes/api.php` con Sanctum para alimentar clientes móviles (`quiosco-app`).
    - En `quiosco-web`, `routes/api.php` fue suprimido y `bootstrap/app.php` no registra el archivo de rutas API ni el middleware `statefulApi()`. La app móvil `quiosco-app` no podrá conectarse hasta que se reinstauren los endpoints API.

---

## 6. Brecha hacia Laravel 13: Diagnóstico en `quiosco-web`

El proyecto `quiosco-web` ya fue migrado a Laravel 13 en su infraestructura base. A continuación se audita el cumplimiento de la guía oficial de migración (`laravel.com/docs/13.x/upgrade`):

| Requisito / Cambio Oficial Laravel 13 | Estado en `quiosco-web` | Archivo / Línea Afectada                                         | Diagnóstico                                                                                                                                      |
| :------------------------------------ | :---------------------: | :--------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------- |
| **PHP >= 8.3 Obligatorio**            |       ✅ Cumplido       | `composer.json:13`                                               | `"php": "^8.3"`. Ejecutando bajo PHP 8.5.4 en el host.                                                                                           |
| **Laravel Framework v13.x**           |       ✅ Cumplido       | `composer.json:17`                                               | `"laravel/framework": "^13.17"` (Instalado: **v13.42.0**).                                                                                       |
| **Laravel Tinker v3.x**               |       ✅ Cumplido       | `composer.json:18`                                               | `"laravel/tinker": "^3.0"` instalado.                                                                                                            |
| **Inertia Laravel v3.x**              |       ✅ Cumplido       | `composer.json:14`                                               | `"inertiajs/inertia-laravel": "^3.0"` instalado.                                                                                                 |
| **Pest v5.x / PHPUnit 12**            |       ✅ Cumplido       | `composer.json:29`                                               | `"pestphp/pest": "^5.3"` y `pest-plugin-laravel: ^5.0`.                                                                                          |
| **Laravel Boost MCP**                 |       ✅ Cumplido       | `composer.json:23`                                               | `"laravel/boost": "^2.2"` configurado con `boost.json`.                                                                                          |
| **Uso de PHP Attributes en Modelos**  |       ✅ Adoptado       | `app/Models/User.php:28`<br>`app/Models/Products/Product.php:14` | Se usan `#[Fillable]`, `#[Hidden]`, `#[Table]` nativos de Laravel 13 en reemplazo de propiedades protegidas tradicionales.                       |
| **Bootstrap Routing**                 |       ✅ Adaptado       | `bootstrap/app.php:12-16`                                        | Usa la configuración simplificada de Laravel 11/13 (`Application::configure`). _Nota: Falta añadir `api:` si se requiere conectar la app móvil._ |
| **Inertia Global Layout Resolver**    |       ✅ Adoptado       | `resources/js/app.tsx:14-22`                                     | Usa la función `layout: (name) => ...` nativa de Inertia v3 en `createInertiaApp`, eliminando el problema de re-montado de layouts de la v12.    |

---

## 7. Análisis de Riesgos

1. **Riesgo Crítico de Pérdida de Datos en Migración de BD:**  
   Si se corre `php artisan migrate` sobre la base de datos de producción de la v12, fallará o destruirá información porque:
    - `orders` no encontrará la columna `status` ni los campos `user_address_id`.
    - `products.price` y `products.image` serán eliminados sin haber transferido los precios a `product_variants` ni los archivos a `media`.
    - Las órdenes perderán sus relaciones al cambiar la tabla `order_products` a `orders_products`.
2. **Inconsistencia de Tipado en Compilación (Bloqueo de Build):**  
   El comando `tsc --noEmit` falla actualmente con error de código de salida 2 debido al import inexistente en `resources/js/pages/settings/security.tsx` (L10).
3. **Desconexión de la App Móvil (`quiosco-app`):**  
   Al haberse eliminado las rutas `/api/*` y los controladores API en `quiosco-web`, la aplicación móvil no tiene endpoints a los cuales apuntar para el inicio de sesión ni para la consulta de catálogo.

---

## 8. Plan de Migración Ordenado por Pasos (Checklist)

A continuación se define la hoja de ruta secuencial para completar la migración de forma segura y consistente:

```
[Fase 1: Correcciones Inmediatas]
  │
  ├─► [Fase 2: Datos & Modelos de Órdenes] ──┐ (En paralelo)
  │                                           ├─► [Fase 4: Quiosco & Checkout] ──► [Fase 5: Consolas Admin] ──► [Fase 6: Pruebas & Mobile]
  └─► [Fase 3: Script de Migración v12→v13] ─┘
```

### Fase 1: Correcciones Inmediatas de Estabilidad (Tooling y Build)

- [ ] **1.1.** Corregir el import roto en `resources/js/pages/settings/security.tsx` (cambiar `@/components/manage-passkeys` por `@/components/app/manage-passkeys`).
- [ ] **1.2.** Renombrar `resources/js/pages/admin/categories/create=category.tsx` a `create-category.tsx` y actualizar `ProductCategoryController.php` (L34).
- [ ] **1.3.** Verificar que `pnpm run types:check` (`tsc --noEmit`) pase sin ningún error.

### Fase 2: Finalización de Modelos y Migraciones Pendientes

- [ ] **2.1.** Completar el modelo `App\Models\Client\UserAddress` (`$fillable`, `softDeletes`, relación `user()`).
- [ ] **2.2.** Completar el modelo `App\Models\Orders\Order` (`$fillable`, relaciones `user()`, `products()`, `address()`, `createdBy()`).
- [ ] **2.3.** Completar el modelo `App\Models\Orders\OrderProduct` (`$fillable`, relaciones con `Order` y `ProductVariant`).
- [ ] **2.4.** Agregar relaciones inversas faltantes: `ProductCategory::products()` y `ProductVariant::product()`.
- [ ] **2.5.** Ejecutar las 4 migraciones pendientes (`user_addresses`, `orders`, `orders_products`, `orders_addresses`) en el entorno de desarrollo local.

### Fase 3: Estrategia Segura de Migración de Datos (v12 → v13)

_No ejecutar directamente contra producción. Preparar un comando Artisan (`php artisan migrate:v12-to-v13`) con esta lógica:_

- [ ] **3.1. Migración de Usuarios:** Mapear `admin == 1` a `role = 'admin'` y `admin == 0` a `role = 'client'`.
- [ ] **3.2. Migración de Productos & Variantes:** Por cada producto v12:
    - Crear el producto en v13 con `with_variants = false`.
    - Crear un registro en `product_variants` con `name = 'Estándar'`, `available = true`, y `price = round(v12_product.price * 100)`.
    - Mover la imagen desde `storage/app/products/{image}` a la colección polimórfica `main_image` de Spatie Media Library.
- [ ] **3.3. Migración de Direcciones:** Copiar registros de `user_addresses` conservando IDs.
- [ ] **3.4. Migración de Órdenes:**
    - Convertir `total = round(v12_order.total * 100)`.
    - Mapear `order_status_id`: `1 -> 'pending'`, `2 -> 'canceled'`, `3 -> 'preparing'`, `4 -> 'sent'`, `5 -> 'complete'`.
    - Para cada ítem en `order_products`: crear registro en `orders_products` asociándolo a la variante estándar generada en el paso 3.2, congelando `unit_price = round(v12_product.price * 100)`.

### Fase 4: Reconstrucción del Módulo de Quiosco y Cliente (Frontend + Backend)

_(Puede trabajarse en paralelo con la Fase 5)_

- [ ] **4.1.** Crear `KioskController`: ruta pública o de cliente para listar productos activos agrupados por categoría con sus variantes y media.
- [ ] **4.2.** Construir `pages/kiosk/kiosk.tsx` con componentes de catálogo basados en shadcn/ui (`Card`, `Badge`, `Dialog` para selección de variantes).
- [ ] **4.3.** Implementar la gestión de carrito (portar o adaptar `useKioskStore` de Zustand con persistencia).
- [ ] **4.4.** Construir `pages/kiosk/summary.tsx` (Checkout): selección de tipo de pedido (pickup o delivery), cálculo de totales y botón de confirmación con Sonner.
- [ ] **4.5.** Implementar `UserAddressController` y pantalla de direcciones con mapa (Leaflet adaptado al tema oscuro/claro de shadcn).
- [ ] **4.6.** Construir `ClientDashboardController` y vista `pages/client/dashboard.tsx` con el historial de pedidos y estado actual.

### Fase 5: Reconstrucción de la Consola de Pedidos de Administración

_(Puede trabajarse en paralelo con la Fase 4)_

- [ ] **5.1.** Crear `AdminOrdersDashboardController`: vista de pedidos en preparación (`status in ['pending', 'preparing']`).
- [ ] **5.2.** Construir `pages/admin/orders/dashboard.tsx` utilizando componentes shadcn (`Card`, `Badge`, modales con `Dialog` para asignar tiempo estimado de entrega).
- [ ] **5.3.** Crear `DeliveryOrdersController` y vista `pages/admin/orders/delivery.tsx` para pedidos con `status = 'sent'`.
- [ ] **5.4.** Crear vista histórica de pedidos con selector de fecha usando shadcn `Calendar` + `Popover`.
- [ ] **5.5.** Reemplazar las peticiones dispersas de SWR / React Query por una estrategia unificada (polling ligero con Inertia `router.reload({ only: ['orders'] })` o WebSockets/Reverb si se desea tiempo real real).

### Fase 6: Pruebas, API y Cierre

- [ ] **6.1.** Restaurar `routes/api.php` y habilitar `$middleware->statefulApi()` si la aplicación móvil (`quiosco-app`) seguirá operando contra este backend.
- [ ] **6.2.** Escribir Feature Tests en Pest v5 para la creación de productos con variantes y la máquina de estados de pedidos.
- [ ] **6.3.** Ejecutar suite completa de calidad: `@lint:check`, `@types:check` y `@php artisan test`.

---

## 9. Preguntas Abiertas para Decisión del Usuario

Para proceder con la siguiente fase de desarrollo de forma alineada, se requiere definición sobre los siguientes puntos:

1. **Estrategia de Tienda Global de Carrito:** En la v12 se usaba Zustand (`useKioskStore`) con persistencia en localStorage. ¿Deseas mantener Zustand para el quiosco en la nueva versión o prefieres simplificarlo usando estado nativo de React / Context con persistencia?
2. **Estrategia de Tiempo Real para Pedidos Admin:** En la v12 se utilizaba SWR haciendo polling cada 1 segundo (`refreshInterval: 1000`). En Laravel 13 con Inertia v3 podemos usar polling parcial nativo (`router.poll(3000, { only: ['orders'] })`) o Laravel Reverb (WebSockets). ¿Prefieres mantener polling HTTP simple o integrar eventos en tiempo real?
3. **Compatibilidad con la App Móvil (`quiosco-app`):** ¿La app móvil Expo React Native debe seguir consumiendo este backend de Laravel? Si es así, ¿deseas mantener tokens de Sanctum o habilitar autenticación basada en Fortify/API?
4. **Base de Datos de Producción / Datos Existentes:** ¿Existen datos reales de clientes, pedidos y productos en producción de la versión 12 que deban preservarse obligatoriamente, o se trata de una base de datos de desarrollo que puede reinicializarse desde cero con seeders adaptados?
