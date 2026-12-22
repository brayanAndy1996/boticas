# ADR 0001 · Un solo programa en Rust, dividido en módulos, con las tareas de fondo dentro

*Fecha: 2026-12-22 · Estado: propuesto (puerta 2) · Detalle: `03-arquitectura.md`, 3.1 y 3.2*

## Contexto

Una sola persona opera el sistema, en un VPS y con US$ 50 al mes. La carga del piloto es de 0.035 ventas por segundo en hora punta. El plan previo proponía la aplicación, un proceso aparte para tareas de fondo y la biblioteca Apalis.

## Opciones

1. Un programa con la API y las tareas de fondo, y la cola en una tabla propia.
2. Dos procesos y Apalis sobre PostgreSQL.
3. Varios servicios pequeños.

## Decisión

Opción 1. Axum 0.8, Tokio 1.53 y SQLx 0.9 sobre PostgreSQL 18. Cada módulo es una carpeta de Rust con su propio esquema en la base; solo `bd` conoce la conexión. Las reglas viven en `nucleo`, sin base de datos, red ni reloj.

Cada tarea se anota en la misma transacción que el hecho que la origina, y un bucle del mismo programa las toma con `FOR UPDATE SKIP LOCKED`. Un parámetro de arranque permite levantar solo la API o solo las tareas.

No se usa Apalis: su versión 1.0 salió el 2026-10-12, lleva cinco versiones menores en diez semanas, y la cola de envíos al PSE ya es una tabla del dominio.

## Consecuencias

- A favor: una imagen, un despliegue y un registro de errores. El envío al PSE no puede perderse, porque nace con la venta. Comprobado: 20,000 tareas con 16 trabajadores, ninguna tomada dos veces.
- En contra: los reintentos, las esperas y las tareas periódicas son código propio. Una tarea pesada compite con la API, así que su simultaneidad se limita.
- Para agentes: un módulo por carpeta da los límites de cada rol y pruebas por paquete.

## Cómo se revierte

Las tareas están detrás de una interfaz. Cambiar a una biblioteca es reemplazar su implementación; separar el proceso es un parámetro. Costo estimado: una spec de nivel C. Extraer un módulo a otro servicio es posible porque ninguno lee tablas ajenas.
