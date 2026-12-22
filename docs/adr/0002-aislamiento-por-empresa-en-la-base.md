# ADR 0002 · Base compartida con aislamiento por empresa forzado en PostgreSQL

*Fecha: 2026-12-22 · Estado: propuesto (puerta 2) · Detalle: `03-arquitectura.md`, 4 (fila 4)*

## Contexto

Que una empresa vea datos de otra es el peor defecto posible (PL-02, RNF-03) y nadie lo nota desde su botica. Hay recetas, que son datos de salud.

## Opciones

1. Una base compartida, cada fila con su empresa y la base rechazando las ajenas (seguridad por filas).
2. Un esquema por empresa.
3. Una base por empresa.

## Decisión

Opción 1, con tres barreras:

- **En la base.** Toda tabla de empresa lleva `empresa_id` y tiene la seguridad por filas activada y forzada. La aplicación entra con el rol `app`, que no es dueño de las tablas ni puede saltarse la regla. Las migraciones usan otro rol.
- **En el código.** La empresa se fija dentro de cada transacción con `con_empresa()`. La conexión es privada de `bd` y clippy prohíbe nombrar su tipo fuera. Las tareas sin usuario pasan por la misma función.
- **En las pruebas.** Una prueba recorre el catálogo de la base y falla si una tabla con `empresa_id` no está protegida. Las tablas de plataforma son una lista escrita y revisada. En el nivel 2, el ataque completo de `ATAQUES.md` (M-01).

Comprobado en PostgreSQL 16.16: sin empresa fijada se ven 0 filas; insertar una fila de otra empresa es rechazado; la empresa fijada no sobrevive a la transacción en una conexión reutilizada.

## Consecuencias

- A favor: un respaldo y una migración para todas las empresas.
- En contra: las consultas del operador que cruzan empresas necesitan un rol y funciones aparte. Restaurar una sola empresa exige extraerla de un respaldo completo.
- Las pruebas se hicieron en la versión 16; el CI debe repetirlas en la 18.

## Cómo se revierte

Hacia una base por empresa: `con_empresa()` es el único punto que elige conexión, así que puede elegir base. Sirve desde ya para el cliente con servidor exclusivo (D-01b). Mover a todas las empresas es una migración de datos mecánica, pero larga.
