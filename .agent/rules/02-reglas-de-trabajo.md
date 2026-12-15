---
trigger: always_on
---

# Reglas de trabajo

1. **Alcance acotado.** Trabaja en lo solicitado y al terminar corre `/verificar`, resume qué hiciste y qué falta si aplica.
2. **Plan antes de código.** Antes de editar o crear múltiples archivos, lista los archivos que vas a crear o modificar y luego implementa.
3. **No instales dependencias nuevas** sin preguntar ni agregar paquetes fuera del stack definido en `docs/MIGRACION.md`.
4. **No dejes código muerto**: sin imports sin usar, sin archivos huérfanos, sin `console.log`, sin `dd()`, sin TODOs sin dueño.
5. **Seguridad primero**: toda ruta lleva middleware de rol y toda acción sobre un recurso pasa por una Policy (`$this->authorize(...)`). Nunca confiar en que la UI oculta un botón.
6. **Dinero en centavos** siempre en backend y base de datos; convertir solo en el borde de la UI con el helper único (`lib/money.ts`).
7. **Estados y roles** solo vía Enums (`OrderStatusesEnum`, `RolesEnum`). Prohibidos números o strings mágicos.
8. **Tests con cada cambio**: cada Action, Policy y endpoint nuevo o modificado trae su test Pest correspondiente.
9. **Commits sugeridos**: al final de cada tarea propone un mensaje de commit en formato convencional (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`). No hagas commit tú mismo a menos que se pida.
10. **Si algo es ambiguo**, pregunta una vez, de forma concreta, con opciones. No asumas en silencio.
