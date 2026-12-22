# Metodología del proyecto

Rige la skill `.claude/skills/metodologia-fabrica/SKILL.md`. El usuario indicó el 2026-12-22 que no es estricta y que se puede adaptar. Aquí van solo las diferencias; lo que no figure se aplica tal cual.

## Ajustes

| N.º | Fecha | Qué cambia | Razón | Estado |
| --- | --- | --- | --- | --- |
| 1 | 2026-12-22 | El descubrimiento (0.1) parte de los documentos de `reports/`; la entrevista cubre solo lo que falta | La investigación ya está hecha | aplicado |
| 2 | 2026-12-22 | La arquitectura (0.3) no se rehace: el arquitecto critica el plan existente, compara alternativas donde haya duda y lo convierte en ADR | Evita pagar dos veces lo mismo. Sigue siendo puerta humana 2 | aprobado 2026-12-22 |
| 3 | 2026-12-22 | La spec 002 es la prueba de sincronización: dos cajas sin internet y un servidor, nivel A | Es el mayor riesgo técnico y puede cambiar la arquitectura | aprobado 2026-12-22 |
| 4 | 2026-12-22 | Las reglas sanitarias sin validar por un químico farmacéutico llevan la marca `pendiente QF`. No frenan el desarrollo, pero sí el piloto | Hoy no hay QF disponible | aprobado 2026-12-22 |
| 5 | 2026-12-22 | Mutation testing solo en el núcleo de reglas, no en todo archivo de una spec A | En Rust es lento y el valor está en las reglas | aprobado 2026-12-22 |
| 6 | 2026-12-22 | Quien implementa puede **leer** las pruebas visibles, pero no editarlas. `holdout/` sigue cerrado | Necesita entender por qué falla una prueba; la metodología original prohíbe también leerlas | propuesto, se decide en la puerta 3 |

## Lo que no se afloja sin consultar al usuario

- Las puertas humanas.
- Quien implementa no edita las pruebas.
- En nivel A: pruebas primero, escenarios ocultos y ataque adversarial.
