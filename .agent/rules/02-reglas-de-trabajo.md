---
trigger: always_on
---
# Reglas de trabajo

1. **Una fase a la vez.** Ejecuta solo la fase pedida. Al terminar, corre `/verificar`, resume qué hiciste y qué falta, y espera confirmación. No empieces la siguiente fase.
2. **Plan antes de código.** En cada fase, primero lista los archivos que vas a crear/editar. Luego implementa.
3. **No instales dependencias nuevas** que no estén en `docs/MIGRACION.md` sin preguntar. Elimina las que el documento manda eliminar.
4. **No dejes código muerto**: sin imports sin usar, sin archivos huérfanos, sin `console.log`, sin `dd()`, sin TODOs sin dueño.
5. **Seguridad primero**: toda ruta lleva middleware de rol y toda acción sobre un recurso pasa por una Policy (`$this->authorize(...)`). Nunca confiar en que la UI oculta un botón.
6. **Dinero en centavos** siempre en backend y base de datos; convertir solo en el borde de la UI con el helper único.
7. **Estados y roles** solo vía Enums (`OrderStatusesEnum`, `RolesEnum`). Prohibidos números o strings mágicos.
8. **Tests con cada fase**: cada Action, Policy y endpoint nuevo trae su test Pest en la misma fase.
9. **Commits sugeridos**: al final de cada fase propone un mensaje de commit en formato convencional (`feat:`, `refactor:`, `test:`). No hagas commit tú mismo a menos que se pida.
10. **Si algo es ambiguo**, pregunta una vez, de forma concreta, con opciones. No asumas en silencio.
