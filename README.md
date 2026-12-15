# Quiosco Web

Plataforma moderna de autoservicio, mostrador y gestión de pedidos en tiempo real para restaurantes de comida rápida y quioscos gastronómicos.

Construida con **Laravel 13**, **Inertia.js v3**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui**, **Laravel Fortify**, **Laravel Wayfinder** y **Laravel Reverb**.

> **Estado del proyecto:** ✅ Migración v12 → v13 completada y aplicación lista para desarrollo y operación.

---

## Requisitos previos

- **PHP 8.3** o superior (extensiones `pdo_sqlite` / `pdo_mysql`, `mbstring`, `fileinfo`, `pcntl`).
- **Composer 2.7+**
- **Node.js 20+** o **22+ LTS**
- **pnpm 9+** (gestor oficial de paquetes JavaScript; no usar `npm` ni `yarn`).

---

## Instalación y configuración

1. **Instalar dependencias de PHP y JavaScript:**

    ```bash
    composer install
    pnpm install
    ```

2. **Configurar variables de entorno:**

    ```bash
    cp .env.example .env
    php artisan key:generate
    ```

    Verifica que la configuración de WebSockets (Laravel Reverb) en tu `.env` esté activa:

    ```env
    BROADCAST_CONNECTION=reverb

    REVERB_APP_ID=quiosco-app
    REVERB_APP_KEY=quiosco-key
    REVERB_APP_SECRET=quiosco-secret
    REVERB_HOST="localhost"
    REVERB_PORT=8080
    REVERB_SCHEME=http

    VITE_REVERB_APP_KEY="${REVERB_APP_KEY}"
    VITE_REVERB_HOST="${REVERB_HOST}"
    VITE_REVERB_PORT="${REVERB_PORT}"
    VITE_REVERB_SCHEME="${REVERB_SCHEME}"
    ```

3. **Ejecutar migraciones, enlace de almacenamiento y seeders:**
    ```bash
    php artisan storage:link
    php artisan migrate:fresh --seed
    ```

---

## Servidor de desarrollo

El proyecto incluye un comando unificado que inicia en paralelo el servidor HTTP, Vite, Laravel Reverb y el procesador de colas:

```bash
composer dev
```

Servicios levantados:

- **Aplicación Web**: [http://localhost:8000](http://localhost:8000)
- **Vite Dev Server**: [http://localhost:5173](http://localhost:5173)
- **Laravel Reverb (WebSockets)**: `ws://localhost:8080`
- **Queue Worker**: Procesamiento en segundo plano de eventos de broadcasting.

---

## Cuentas de prueba (Seeder)

`UserSeeder` crea un usuario por cada rol con contraseña `password`:

| Rol               | Correo electrónico      | Contraseña | Capacidades principales                                                                                                                      |
| ----------------- | ----------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Administrador** | `admin@quiosco.test`    | `password` | CRUD de productos y categorías, gestión de usuarios (bloqueo, suspensión y cambio de rol Empleado ↔ Cliente), mostrador, tablero y delivery. |
| **Empleado**      | `employee@quiosco.test` | `password` | Tablero de cocina en tiempo real, punto de venta de mostrador, cola de delivery e historial de pedidos.                                      |
| **Cliente**       | `client@quiosco.test`   | `password` | Quiosco, carrito persistente, checkout local o a domicilio, libreta de direcciones con mapa Leaflet y seguimiento de pedidos.                |
| **Invitado**      | _(Sin cuenta)_          | _(N/A)_    | Quiosco y pedidos para consumo en local con código único de 6 caracteres.                                                                    |

---

## Módulos y rutas principales

- **Público / Quiosco:**
    - `/` y `/kiosk`: Catálogo interactivo y carrito (Zustand).
    - `/checkout`: Confirmación de pedido (local para invitados/clientes; delivery para clientes con teléfono y dirección).
    - `/orders/{order}/confirmation`: Confirmación de orden y código de seguimiento.
    - `/screen`: Pantalla pública en tiempo real para TV/sala de espera (muestra solo pedidos locales en preparación y listos, con correos enmascarados en servidor; nunca expone pedidos a domicilio).
- **Cliente (`/dashboard`):**
    - `/dashboard` y `/dashboard/orders`: Historial y estado de pedidos propios.
    - `/dashboard/user-addresses`: Gestión de direcciones con mapa interactivo Leaflet.
    - `/settings/*`: Perfil (incluyendo teléfono obligatorio para delivery), contraseña, 2FA y Passkeys.
- **Empleado y Administrador (`/admin`):**
    - `/admin` y `/admin/board`: Tablero Kanban de órdenes en tiempo real (`pending`, `preparing`, `ready`).
    - `/admin/counter`: Punto de venta de mostrador (búsqueda de cliente por correo o cliente invitado).
    - `/admin/delivery`: Cola de pedidos a domicilio (`pending`, `preparing`, `sent`).
    - `/admin/history`: Historial completo con filtros por fecha y estado.
- **Solo Administrador:**
    - `/admin/products` y `/admin/product-categories`: Gestión de catálogo, variantes e imágenes (Spatie Media Library).
    - `/admin/users`: Gestión de cuentas (bloquear, desbloquear, suspender, levantar suspensión y asignar/revocar rol de Empleado ↔ Cliente).

---

## Pruebas y verificación de calidad

```bash
# Ejecutar suite completa de pruebas Pest
php artisan test

# Comprobar tipos TypeScript
pnpm run types:check

# Comprobar formateo y linting de frontend (Vite Plus Check)
pnpm run check

# Comprobar formato PHP con Laravel Pint
vendor/bin/pint --test
```
