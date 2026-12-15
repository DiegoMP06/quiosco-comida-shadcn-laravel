# FASE 3 — Roles, Policies, bloqueo/suspensión y teléfono

Lee `docs/MIGRACION.md` §4 y §6 y el skill `orders-domain`. Trabaja solo en `quiosco-web/`.

## Tareas

1. **Roles**: `RolesEnum` con admin, employee, client. Middleware de rol con alias (`role:admin`, `role:admin,employee`, `role:client`) registrado en `bootstrap/app.php`. Reagrupar las rutas existentes de admin con el middleware correcto.
2. **Policies**: `UserAddressPolicy`, `OrderPolicy`, `ProductPolicy`, `ProductCategoryPolicy`, `UserPolicy`. Reglas según la matriz de §4. `UserPolicy`: solo admin; no puede bloquear ni suspender a sí mismo ni a otro admin. Aplicar `authorize()` en los controladores existentes (productos y categorías).
3. **Bloqueo y suspensión**:
    - Actions: `BlockUserAction`, `UnblockUserAction`, `SuspendUserAction` (con `until` y `reason` opcional), `UnsuspendUserAction`.
    - Middleware `EnsureUserIsActive` en el grupo web: si el usuario está bloqueado o suspendido, cierra sesión, invalida la sesión y redirige a login con un mensaje en español que incluya el motivo si existe y la fecha de fin si es suspensión.
    - Debe cubrir el login con contraseña **y** con passkey, y no depender de que el usuario vuelva a iniciar sesión (una sesión ya abierta también se cierra).
4. **Teléfono**: campo `phone` en Ajustes → Perfil (frontend en español, `react-hook-form`/`Form`), validado en el Form Request de perfil (formato razonable para México, 10 dígitos, opcional pero normalizado). **No** se pide al registrarse.
5. Compartir `auth.user` con `role`, `phone` y banderas útiles para la UI (`isAdmin`, `isEmployee`, `isClient`) en `HandleInertiaRequests`. Nunca compartir campos sensibles.
6. El menú/sidebar muestra solo lo que el rol puede usar (la seguridad real sigue siendo backend).

## Pruebas (Pest)

- Matriz de roles/Policies con datasets.
- IDOR: cliente A vs direcciones de cliente B.
- Bloqueo, suspensión (con `travel()` para expiración), motivo visible, login con contraseña bloqueado; passkey bloqueado.
- Admin no puede bloquearse ni bloquear a otro admin.
- Actualización de teléfono válida/ inválida.

## Criterios de aceptación

Todo lo anterior con tests verdes más `/verificar`.

## No hacer

Gestión de usuarios en UI (fase 6), órdenes (fase 4).
