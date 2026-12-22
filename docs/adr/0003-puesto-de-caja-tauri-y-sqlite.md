# ADR 0003 · Puesto de caja: programa de Windows con Tauri 2 y SQLite, con la lógica fuera de la cáscara

*Fecha: 2026-12-22 · Estado: propuesto (puerta 2) · Detalle: `03-arquitectura.md`, 2, 3.3 y 6.3*

## Contexto

El puesto de caja debe vender, numerar comprobantes e imprimir durante 48 horas sin internet, en una PC con Windows 10 u 11 y 4 GB (RNF-01, RNF-11). Las reglas deben ser las mismas que aplica el servidor.

## Opciones

1. Tauri 2: pantallas web dentro de un programa cuyo motor es Rust.
2. Electron: lo mismo, con navegador propio; más pesado, y Rust entraría como proceso aparte.
3. Web instalada en el navegador, con SQLite dentro del navegador.

## Decisión

Opción 1, con una condición: **la cáscara de Tauri no contiene lógica**.

- `puesto-nucleo` (Rust, sin Tauri) tiene la base local, la cola de envío, la sincronización y la impresión. Usa `nucleo` para las reglas.
- Base local SQLite con rusqlite 0.43, escritura confirmada en disco y tablas estrictas.
- `puesto-sim` levanta el mismo `puesto-nucleo` sin ventana, para pruebas.
- Los tipos entre pantallas y Rust se generan con ts-rs 12. No se usa `tauri-specta`, que sigue en versión candidata para Tauri 2.
- Base: Tauri 2.13.0 y su actualizador 2.14.1.

La opción 3 se descarta porque el navegador puede borrar su almacenamiento, y allí estaría la numeración de comprobantes.

## Consecuencias

- A favor: un solo `nucleo` para servidor y puesto. Compilar el núcleo del puesto para Windows desde Linux tomó 11 s, así que se vigila a diario.
- En contra: el instalador necesita un ejecutor Windows y dos firmas. Depende del motor web de Windows (WebView2), sin validar aún en la PC de la botica. Tauri 3 está en alfa: habrá una migración.
- Sin probar: ticketera real, cifrado de la base local, tiempo de compilación en Windows.

## Cómo se revierte

A Electron: las pantallas no cambian y `puesto-nucleo` se expone como proceso local, igual que hace `puesto-sim`. Costo estimado: una spec de nivel B. La señal es la prueba con el equipo real de la botica.
