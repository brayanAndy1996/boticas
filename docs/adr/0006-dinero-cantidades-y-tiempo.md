# ADR 0006 · Dinero en céntimos enteros, cantidades en unidad mínima y tiempo en UTC con día de Lima

*Fecha: 2026-12-22 · Estado: propuesto (puerta 2) · Detalle: `03-arquitectura.md`, 4 (filas 1 a 3)*

## Contexto

Un céntimo de error por comprobante no se ve y se repite (M-09). El mismo valor pasa por Rust, PostgreSQL, SQLite, JSON y TypeScript. Los plazos se cuentan en días de Lima y las PC de mostrador suelen tener mal la hora (RNF-12, RNF-13).

## Opciones

- **Dinero:** biblioteca de decimales (`rust_decimal`) con `NUMERIC` en la base, o enteros de céntimos con tipo propio.
- **Tiempo:** hora local de Lima guardada, o instante universal más el día de Lima calculado.

## Decisión

- **Dinero:** `Centimos`, un entero de 64 bits. Tasas en puntos básicos. Todo redondeo vive en `nucleo`, con su modo explícito. El costo por unidad mínima usa un segundo tipo de escala fija, que define la spec de M-08.
- **Cantidades:** `Unidades`, entero en unidad mínima. Caja y blíster se convierten solo mediante la presentación.
- **Tiempo:** instantes en UTC. Cada operación guarda la hora del equipo, el desfase medido con el servidor y un contador local. Los plazos usan `FechaLima`. El reloj se inyecta: ningún código lee la hora del sistema por su cuenta.

Comprobado: en SQLite una columna `NUMERIC(12,2)` sumó 0.1 + 0.2 = 0.30000000000000004, y un decimal guardado como texto se suma como flotante. Con enteros la suma es exacta. clippy detecta `f64`, su aritmética y la lectura directa del reloj.

## Consecuencias

- A favor: el mismo comportamiento en las cinco capas; los tipos impiden mezclar soles con unidades.
- En contra: mostrar "S/ 12.50" exige pasar por `packages/formato`. Las divisiones (IGV, prorrateos) deben escribir a dónde va el resto.

## Cómo se revierte

Es la más cara: toca cada tabla, cada contrato y cada cálculo. Por eso se decide antes de la primera migración. Agregar precisión después (milésimas) es multiplicar por una constante en una migración; volver a decimales de biblioteca sería reescribir `nucleo`.

## Cambio del 2026-12-22

Las fechas usan `jiff` 1.0 y no `chrono`: RUSTSEC-2026-0543 y 0555 declaran sin mantenimiento a `chrono` y `chrono-tz`, y recomiendan `jiff`. Se comprobó con PostgreSQL 18: instante de ida y vuelta exacto y día de Lima correcto con el equipo en otra zona. `utoipa` y `ts-rs` aún no reconocen `jiff` 1.x: en los contratos se declara el tipo a mano (texto con formato fecha-hora). Los nombres de `jiff` 1.0 difieren de los de 0.2 (por ejemplo, `to_zoned_datetime`): conviene consultar su código en vez de recordarlo.
