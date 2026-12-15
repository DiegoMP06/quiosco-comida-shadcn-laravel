---
trigger: always_on
---

# Contexto del proyecto

- Workspace principal: `quiosco-web/` (raíz del proyecto Laravel 13). Todos los comandos (`php artisan`, `composer`, `pnpm`, `vendor/bin/pint`) se ejecutan directamente en esta carpeta.
- Estado: **Migración desde v12 (`quiosco-comida`) completada**. `quiosco-web` es una aplicación independiente y funcional.
- Documento de referencia de arquitectura y reglas de negocio: `docs/MIGRACION.md`. Si una instrucción lo contradice, detente y pregunta.
- Stack: Laravel 13, PHP 8.3+, Inertia v3, React 19, TypeScript, shadcn/ui + Radix, Tailwind v4, Wayfinder, Pest 5, Reverb, pnpm (nunca npm).
- Idioma: toda la UI y mensajes al usuario en **español**. El código (nombres de clases, variables, rutas) en inglés. Comentarios en español, solo cuando aporten.
- Base de datos: las migraciones reflejan el esquema final; usar `php artisan migrate:fresh --seed` para entornos locales o de prueba.
- Fuera de alcance salvo indicación explícita: `quiosco-app` (móvil) y `routes/api.php`.
- Antes de usar una API de Laravel/Inertia/Reverb/Echo/Pest que no estés 100% seguro que existe en estas versiones, consulta la documentación con las herramientas de Laravel Boost (`search-docs`). No inventes APIs.
