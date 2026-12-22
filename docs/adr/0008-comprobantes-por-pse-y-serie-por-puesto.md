# ADR 0008 · Comprobantes por un PSE detrás de un puerto, con serie propia de cada puesto de caja

*Fecha: 2026-12-22 · Estado: propuesto (puerta 2); **depende de P-08** · Detalle: `03-arquitectura.md`, 3.3 y 4 (fila 7)*

## Contexto

El comprobante es un documento legal con numeración correlativa y plazos (M-10). El puesto de caja debe emitirlo sin internet. Aún no hay PSE elegido ni se sabe si tiene ambiente de pruebas.

## Opciones

1. Emisión directa a SUNAT: sin costo por comprobante, pero con certificados que custodiar y bibliotecas en Rust recientes.
2. Un PSE, llamado desde cualquier parte del código.
3. Un PSE detrás de un puerto, con simulador.

Para la numeración: que la asigne el servidor (imposible sin internet) o cada puesto, con serie propia.

## Decisión

- Opción 3. El puerto `Emisor` tiene una versión simulada, que es la que corre por defecto, y un adaptador por PSE.
- **La serie pertenece a un solo puesto de caja.** El número se toma en la misma transacción local que la venta. El servidor nunca renumera. Un equipo de reemplazo recibe una serie nueva.
- La cola de envío es una tabla del dominio. Cada intento y cada respuesta son hechos; el plazo que queda se calcula con una regla con vigencia.
- El servidor avisa si falta un número, se repite o retrocede.

## Consecuencias

- A favor: dos puestos nunca generan el mismo número, y cambiar de PSE no toca el resto.
- **Supuesto sin validar:** que el PSE acepte comprobantes ya numerados y fechados por el puesto, y qué debe llevar la boleta impresa antes de que el PSE la firme. Si la respuesta es no, sin internet solo se podría vender dejando el comprobante para después, y eso lo decide el contador.

## Cómo se revierte

Cambiar de PSE o pasar a emisión directa: otro adaptador del mismo puerto, una spec de nivel A. La regla de serie por puesto no se revierte sin rehacer la venta sin internet.
