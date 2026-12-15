---
description: Porta una pantalla o controlador de la v12 a la v13 (argumento: ruta del archivo v12)
---

1. Activa el skill `port-from-v12` y lee `docs/MIGRACION.md`.
2. Lee el archivo v12 indicado por el usuario (solo lectura) y los archivos que usa (store, helpers, controlador, tipos).
3. Describe en 5–8 líneas qué hace y qué defectos de la v12 NO deben repetirse.
4. Propón la lista de archivos de la v13 a crear/editar y espera confirmación si el alcance supera 6 archivos.
5. Impleméntalo con las convenciones de los skills `laravel-backend` e `inertia-react-frontend` y las reglas de `orders-domain`.
6. Escribe los tests Pest y ejecuta `/verificar`.
7. Resume: qué se portó, qué cambió a propósito respecto a la v12 y por qué.
