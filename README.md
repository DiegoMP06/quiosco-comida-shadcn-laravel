# Kit de migración quiosco-comida (v12) → quiosco-web (v13)

## Estructura de carpetas (workspace = esta carpeta)

```
Quiosco_Comida/               <- abre ESTA carpeta como workspace en Antigravity
├── .agent/
│   ├── rules/                reglas siempre activas
│   ├── skills/               conocimiento que el agente carga según la tarea
│   └── workflows/            comandos /fase-1 … /fase-8, /verificar, /portar-pantalla
├── docs/MIGRACION.md         resumen final = fuente de verdad
├── prompts/FASE-1..8.md      prompts detallados (los workflows los invocan)
├── quiosco-comida/           v12 (SOLO LECTURA, referencia)
└── quiosco-web/              v13 (aquí se trabaja)
```

## Cómo usarlo

1. Mueve `quiosco-comida` y `quiosco-web` dentro de `Quiosco_Comida/` y copia aquí `.agent/`, `docs/` y `prompts/`.
2. Abre `Quiosco_Comida/` como workspace (así el agente ve ambos proyectos).
3. Ejecuta un workflow por fase: `/fase-1-base`, revisa el resultado, haz commit, y sigue con `/fase-2-datos`, etc.
4. Al final de cada fase ejecuta `/verificar`.
5. Para pantallas sueltas de la v12 usa `/portar-pantalla <ruta del archivo v12>`.

## Reglas de oro

- Una fase a la vez. No avanzar hasta que `/verificar` pase y hagas commit.
- Haz `git init` / commit en `quiosco-web` antes de empezar la fase 1.
- Si algo contradice `docs/MIGRACION.md`, el agente debe preguntar, no improvisar.
