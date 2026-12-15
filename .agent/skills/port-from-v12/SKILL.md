---
name: port-from-v12
description: Método para portar una pantalla, controlador o componente de quiosco-comida (v12) a quiosco-web (v13) sin copiar deuda técnica. Úsala cuando haya que reconstruir una vista o lógica que existía en la v12.
---

# Portar de v12 a v13

La v12 es **solo lectura**. Se lee para entender comportamiento, no se copia código.

## Pasos

1. **Leer** el archivo v12 (controlador + vista + store/helpers que use) y describir en 5–8 líneas qué hace.
2. **Mapear** a la v13:
    | v12                                 | v13                                          |
    | ----------------------------------- | -------------------------------------------- |
    | `@heroicons/react`, lucide mezclado | solo `lucide-react`                          |
    | `react-toastify` / `sweetalert2`    | `sonner` / `ConfirmDialog`                   |
    | `@headlessui/react`                 | `Dialog`, `DropdownMenu` de shadcn           |
    | `react-date-picker`                 | `Calendar` + `Popover`                       |
    | `useSWR` / `react-query`            | props de Inertia + `router.reload({ only })` |
    | `order_status_id` numérico          | `OrderStatusesEnum`                          |
    | precio decimal / `products.price`   | centavos, `product_variants.price`           |
    | `<MainLayout>` envuelto a mano      | resolver global de layouts                   |
    | validación inline                   | Form Request                                 |
    | lógica en controlador               | Action                                       |
    | sin Policy                          | Policy + middleware de rol                   |
3. **Corregir** los defectos conocidos de la v12: IDOR en direcciones, números mágicos, rutas relativas, typos (`OrderSumary`), relaciones sin tipo de retorno, ausencia de casts.
4. **Implementar** siguiendo los skills `laravel-backend` e `inertia-react-frontend`, y las reglas de `orders-domain`.
5. **Probar** (skill `pest-testing`) y ejecutar `/verificar`.

## Salida esperada

Al terminar, resumir: qué se portó, qué se cambió a propósito respecto a la v12 y por qué, y qué quedó pendiente.
