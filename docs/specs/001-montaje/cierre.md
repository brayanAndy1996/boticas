# 001 · Cierre

Fusión: PR #1 hacia `main`, pendiente del usuario (puerta 3)

## Decisiones

- `jiff` reemplaza a `chrono`, declarado sin mantenimiento (ADR 0006, «Cambio del 2026-12-22»).
- `object_store` se retiró del montaje porque arrastra `chrono` y nada lo usa todavía.
- Los agentes de `.claude/agents/` se usaron desde T10. Hasta T9 trabajaron agentes generales con el rol escrito en la tarea, sin el hook.
- El hook permite escribir en la carpeta temporal a propósito.

## Hallazgos

Tres, en `docs/specs/HALLAZGOS.md`: dos medios (consultas de `bd`, `chrono`) y uno bajo (`object_store`). El de `chrono` está resuelto; los otros dos están asignados a las specs 002 y 007.

## Pendientes que hereda la spec 002

- Primera tarea: decidir cómo escribe consultas comprobadas un módulo, antes de crear `mod-sincronizacion`.
- `puesto-nucleo`, `puesto-sim`, `packages/puente-puesto`, el tipo `Operacion`, el generador `nueva-operacion` y el trabajo de mutantes.
- Ampliar la prueba del canario cuando haya endpoints que reciban datos.
- Los supuestos 6 y 8 de `03-arquitectura.md` 8.3 pasan a las specs 006 y 009 si se aprueba el backlog.

## Avisos para quien siga

- Los subagentes de este repositorio se cargan al abrir la sesión.
- `semgrep scan` solo mira archivos rastreados por git: los nuevos se revisan tras `git add`.
- El CI nivel 1 de TypeScript instala también las herramientas de Rust si no hay caché; separarlo ahorraría minutos en un repositorio privado.
- `jiff` 1.0 cambió nombres respecto a 0.2: conviene leer su código en vez de recordarlo.

## Métricas

| Campo | Valor |
| --- | --- |
| Horas | 1.6, de la puerta 2 a la verificación |
| Costo/tokens | cerca de 1.7 millones de tokens en subagentes; sin contar al orquestador |
| Escalamientos | 0 |
| Hallazgos (b/m/a) | 1/2/0 |
| Rendimiento a la primera | 8 de 12 (67 %). El orquestador completó T1 (dependencias y órdenes que faltaban), T3 (recompilar ante migraciones), T4 (exposición de simuladores) y T9 (un dibujo) |
| Mutantes muertos | no aplica (nivel D). Cinco sabotajes a mano, cinco detectados |
| Defectos escapados | 0 (se actualiza si aparecen) |
| Minutos de CI | Nivel 1, primera corrida: Rust 7:46 y TypeScript 6:23, de los que unos 6 son instalar herramientas. Nivel 2: suite 11:40, cáscara 6:53. CA-12 se cumple en parte: ver `resultados.md` |

El 67 % queda bajo el 70 % que la metodología usa como señal. La causa común fue que una tarea no podía tocar archivos que otra poseía; en la 002 conviene que T1 fije también las órdenes y las rutas de exportación.
