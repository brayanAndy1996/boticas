# ADR 0007 · Hechos que solo se agregan, impuesto por los permisos de la base

*Fecha: 2026-12-22 · Estado: propuesto (puerta 2) · Detalle: `03-arquitectura.md`, 4 (fila 5)*

## Contexto

Movimientos, ventas, comprobantes, bitácora y libros son prueba en una inspección (RF-012, RF-013, RF-103). El saldo es la suma de los movimientos. Una regla que solo vive en el código se rompe con un descuido.

## Opciones

1. Convención en el código: "no se edita".
2. Permisos de la base: el rol de la aplicación no puede modificar ni borrar hechos.
3. Lo anterior más una cadena de huellas en todas las tablas.

## Decisión

Opción 2 para todos los hechos, y cadena de huellas solo en los libros y la bitácora.

- Cada tabla se declara **hecho** o **maestro**. Sobre los hechos, el rol `app` tiene solo lectura e inserción.
- Lo que cambia de estado (un comprobante pasa de emitido a aceptado) no se edita: cada cambio es otro hecho, y el estado vigente se guarda en una tabla aparte que se puede reconstruir.
- Corregir es agregar: nota de crédito, ajuste, asiento de corrección.
- En libros y bitácora, cada asiento guarda una huella del anterior, y una tarea nocturna verifica la cadena.
- La eliminación de datos personales no toca hechos: estos guardan un identificador opaco de la persona (R-03).

Comprobado: con esos permisos, `UPDATE`, `DELETE` y `TRUNCATE` devuelven "permiso denegado", y la prueba del catálogo detecta un hecho con permisos de más.

## Consecuencias

- A favor: ni un error del programa ni un agente pueden alterar la historia. El saldo se puede recalcular siempre.
- En contra: corregir un dato mal cargado exige una operación de corrección, también para el operador. Las tablas crecen sin límite, aunque el piloto genera cerca de 1 GB al año.
- Una migración que necesite reescribir hechos requiere el rol de migración y revisión del arquitecto.

## Cómo se revierte

Relajarlo es conceder permisos en una migración: barato. Lo caro es el camino contrario, imponerlo después sobre datos ya editados; por eso se adopta desde la primera tabla.
