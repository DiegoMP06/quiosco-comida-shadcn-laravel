---
name: pest-testing
description: Cómo escribir pruebas Pest 5 para quiosco-web (Actions, Policies, rutas por rol, bloqueo/suspensión, transiciones de estado, broadcasting). Úsala al crear o modificar tests o al cerrar una fase.
---

# Pruebas con Pest 5

## Organización

- `tests/Feature/<Dominio>/` para HTTP, Policies y broadcasting. `tests/Unit/` para Enums, helpers y Actions puras.
- Usar `RefreshDatabase`. Factories con estados: `User::factory()->admin()`, `->employee()`, `->client()`, `->blocked()`, `->suspended()`.

## Qué se prueba siempre

1. **Policies / roles**: matriz de `docs/MIGRACION.md` §4 (cada rol puede / no puede). Usa `dataset()` para recorrer roles.
2. **Órdenes**:
    - Transiciones válidas e inválidas, local vs delivery, cancelación solo desde pending/preparing.
    - `CreateOrderAction`: invitado + delivery ⇒ rechazado; mostrador + delivery ⇒ rechazado; total calculado en servidor; precio congelado.
    - Código único: formato, alfabeto sin 0/O/1/I, no se genera para órdenes con cuenta, reintento ante colisión.
3. **Usuarios**: bloqueo, suspensión con vencimiento (`travel()`), motivo mostrado, admin no puede bloquearse ni bloquear a otro admin, login con contraseña y con passkey rechazado.
4. **IDOR**: cliente A no puede ver/editar/borrar direcciones u órdenes del cliente B.
5. **Broadcast**: `Event::fake()`; se emiten `OrderChanged` y `OrderDisplayUpdated`; el payload público no contiene correo completo, teléfono, dirección ni montos; no se emite el público para delivery.
6. **Paridad PHP↔TS**: test que lee `resources/js/enums/order-status.ts` y comprueba que contiene exactamente los valores de `OrderStatusesEnum`.

## Estilo

- Sintaxis `it('...')`/`test('...')` en español descriptivo.
- Un comportamiento por test; datasets para variantes.
- Comando: `php artisan test --compact` (o `--filter=` mientras se desarrolla).
