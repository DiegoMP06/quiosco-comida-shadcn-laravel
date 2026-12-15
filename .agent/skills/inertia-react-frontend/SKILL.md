---
name: inertia-react-frontend
description: Convenciones de frontend para quiosco-web (Inertia v3, React 19, TypeScript, shadcn/ui, Tailwind v4). Úsala al crear o editar páginas, formularios, componentes, stores, helpers o tipos en resources/js.
---

# Frontend Inertia v3 + React + shadcn — convenciones

## Estructura (`resources/js`)

- `pages/<rol-o-dominio>/<nombre>.tsx` en **kebab-case** (`create-category.tsx`, nunca `=` ni mayúsculas).
- `components/ui/` → shadcn (no editar salvo necesidad real).
- `components/app/` → componentes propios: `PageHeader`, `ConfirmDialog`, `DataPagination`, `EmptyState`, `OrderCard`, `StatusBadge`, `MaskedEmail`, etc.
- `lib/money.ts` → **único** helper de dinero (`toCents`, `fromCents`, `formatMoney`). Prohibido formatear precios en otro lado.
- `enums/order-status.ts` → espejo del `OrderStatusesEnum` de PHP (mismos valores, mismas etiquetas en español).
- `stores/` → Zustand (solo carrito del quiosco y estado de UI realmente global).
- `types/` → tipos por dominio. Prefiere tipos derivados de las props reales de Inertia.
- `actions/` y `routes/` → generados por Wayfinder. **Nunca** editarlos a mano ni escribir URLs literales.

## Layouts

- Usar el resolver global de layouts de `app.tsx` (Inertia v3). **No** envolver cada página con `<MainLayout>` a mano.

## Formularios

- `react-hook-form` en todos, con `mode: 'onChange'` o `'onTouched'` (validación en tiempo real).
- Simples: inputs de shadcn. Complejos (variantes, direcciones con mapa, checkout): componente `Form` de shadcn (`FormField`, `FormItem`, `FormMessage`).
- Envío con `router.post/put/patch/delete(action(), data, { ... })`.
- Errores del servidor → `setError(campo, { message })` mapeando el objeto `errors` de `onError`. Un error global se muestra con Sonner.
- Estado de envío con `onStart`/`onFinish`, deshabilitando el botón.
- Excepción: las pantallas de auth del starter kit que ya usan `<Form>` de Inertia pueden conservarlo.

## UI

- Iconos: **solo** `lucide-react`. Notificaciones: **solo** `sonner` (`toast.success/error`).
- Confirmaciones destructivas: `ConfirmDialog` (basado en `AlertDialog`). Menús: `DropdownMenu`. Modales: `Dialog`. Fechas: `Calendar` + `Popover`.
- Clases con `cn()`. Tailwind v4, tokens del tema (nada de colores hex sueltos). Soporte claro/oscuro.
- Todo texto visible en **español**. Fechas con `es-MX`, moneda MXN.
- Accesibilidad: labels asociados, `aria-label` en botones solo-icono, foco visible.

## Datos

- Sin React Query ni SWR. Los datos llegan por props; refrescar con `router.reload({ only: ['clave'] })`.
- Tiempo real: ver skill `realtime-reverb`.

## Imports

- Siempre alias `@/`. Nunca rutas relativas `../`.
- Orden de imports lo resuelve Prettier (`prettier-plugin-organize-imports`).

## Anti-patrones

- Usar `heroicons`, `react-toastify`, `swr`, `@tanstack/react-query`, `sweetalert2`, `@headlessui/react`.
- `any` en TypeScript; `useEffect` para derivar estado que puede calcularse en render.
- Duplicar componentes en vez de extraer a `components/app/`.
