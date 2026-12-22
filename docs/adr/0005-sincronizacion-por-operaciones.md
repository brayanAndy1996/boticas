# ADR 0005 · Sincronización propia por operaciones y número de cambio por empresa

*Fecha: 2026-12-22 · Estado: propuesto (puerta 2); **la spec 002 lo confirma o lo cambia** · Detalle: `03-arquitectura.md`, 3.3 y 8.2*

## Contexto

Es el mayor riesgo técnico (M-04). Dos puestos de caja venden sin internet y al volver nada puede perderse, duplicarse ni cambiar de número. Y ningún puesto puede saltarse un cambio del servidor: sería seguir vendiendo un lote inmovilizado.

## Opciones

- **Subida:** un producto que copia filas (PowerSync, Electric) o un protocolo propio de operaciones completas.
- **Descarga:** numerar los cambios con una secuencia corriente, o con un contador por empresa.

## Decisión

- **Subida propia, por operaciones.** Cada una lleva código único, equipo, número corrido del equipo y huella del contenido. El servidor la guarda como llegó y después la aplica; aplicar dos veces no cambia nada.
- **Una sola puerta de escritura:** los hechos creados desde la web siguen la misma ruta.
- **Descarga por número de cambio.** Una fila por empresa guarda el último número y se actualiza **como último paso de la transacción**.
- **Época:** número que cambia al restaurar el servidor; los puestos reenvían y vuelven a descargar.

Medido en PostgreSQL 16:

- Secuencia corriente: un lector perdió 4,758 de 8,558 cambios.
- Contador al final: 0 perdidos y 0 huecos, también con 20% de transacciones abortadas.
- Ritmo: 2,050 transacciones por segundo en una empresa, 327 con disco lento simulado, 86 si el contador se toma al inicio. El piloto necesita 0.035.

## Consecuencias

- A favor: se validan operaciones con reglas legales, no filas.
- En contra: las escrituras de una misma empresa se confirman de una en una; el candado es por empresa, así que no frena a las demás. Todo tipo de hecho necesita su función de aplicar.
- Sin probar: reloj cambiado, equipo clonado, 48 horas reales.

## Cómo se revierte

Si la spec 002 falla: un solo puesto sin internet por local. Si el contador estorbara: numerar después de confirmar, con un único numerador. Las operaciones guardadas permiten reconstruir las tablas.
