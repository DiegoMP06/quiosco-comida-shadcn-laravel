---
trigger: always_on
---
# Contexto del proyecto

- Workspace: `Quiosco_Comida/` con dos proyectos:
  - `quiosco-comida/` = **v12, SOLO LECTURA**. Nunca modificar, formatear ni ejecutar `composer`/`pnpm`/`artisan` allí. Úsalo únicamente para leer la lógica y los textos a portar.
  - `quiosco-web/` = **v13, aquí se trabaja**. Todos los comandos se ejecutan dentro de esta carpeta.
- Fuente de verdad de decisiones: `docs/MIGRACION.md`. Léelo al empezar cualquier fase. Si una instrucción lo contradice, detente y pregunta.
- Stack: Laravel 13, PHP 8.3+, Inertia v3, React 19, TypeScript, shadcn/ui + Radix, Tailwind v4, Wayfinder, Pest 5, Reverb, pnpm (nunca npm).
- Idioma: toda la UI y mensajes al usuario en **español**. El código (nombres de clases, variables, rutas) en inglés. Comentarios en español, solo cuando aporten.
- No hay datos previos: se editan las migraciones existentes y se usa `php artisan migrate:fresh --seed`.
- Fuera de alcance: `quiosco-app` (móvil) y `routes/api.php`.
- Antes de usar una API de Laravel/Inertia/Reverb/Echo/Pest que no estés 100% seguro que existe en estas versiones, consulta la documentación con las herramientas de Laravel Boost (`search-docs`). No inventes APIs.
