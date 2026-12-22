# ADR 0009 · Contratos generados desde Rust hacia TypeScript

*Fecha: 2026-12-22 · Estado: propuesto (puerta 2) · Detalle: `03-arquitectura.md`, 4 (fila 9)*

## Contexto

Backend y frontend los escriben agentes distintos, en paralelo. Si cada uno imagina la API, no encajan. La metodología pide que inventar un punto de la API no compile.

## Opciones

1. Escribir primero un archivo OpenAPI a mano y generar ambos lados.
2. Definir los tipos en Rust y generar de ahí el OpenAPI y el cliente.
3. Compartir un esquema neutral (protobuf).

## Decisión

Opción 2.

- Los tipos de la API y de las operaciones viven en `crates/contratos`, carpeta del arquitecto. Se escriben antes que el código que los usa.
- utoipa 6.0 genera el OpenAPI. orval 8.52 genera `packages/api-cliente`: funciones con tipos y simuladores para probar pantallas.
- Los tipos entre las pantallas del puesto y `puesto-nucleo` se generan con ts-rs 12 en `packages/puente-puesto`.
- El CI regenera todo y falla si el resultado difiere de lo guardado. Nadie edita lo generado.
- Las pantallas no pueden llamar a la red ni al puente fuera del cliente generado (regla de ESLint).
- TypeScript 6.0.3: la 7 todavía no la admite `typescript-eslint` 8.77.

## Consecuencias

- A favor: una sola fuente de verdad, en el lenguaje con el compilador más estricto. El frontend avanza con simuladores antes de que exista el backend.
- En contra: cambiar un contrato es un cambio en Rust que hace el arquitecto. Los generadores a veces producen nombres incómodos.
- El dinero viaja como entero de céntimos y las fechas como texto en formato estándar; `packages/formato` es el único que los muestra.

## Cómo se revierte

El generador del cliente es reemplazable: el OpenAPI no cambia. Pasar a "OpenAPI primero" es conservar el archivo generado y dejar de generarlo. Costo: una spec de nivel D.
