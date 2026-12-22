# ADR 0010 · Despliegue: un VPS, respaldo continuo en otro proveedor y un VPS mínimo de pruebas y vigía

*Fecha: 2026-12-22 · Estado: propuesto (puerta 2) · **Requiere decisión del usuario** · Detalle: `03-arquitectura.md`, 5*

## Contexto

Tope de US$ 50 al mes para producción, pruebas, archivos y respaldos (D-06). Una persona, sin guardia. RNF-04 pide perder 15 minutos como máximo y restaurar en 4 horas; RNF-15, un aviso externo en 5 minutos. El plan previo (4 vCPU y 8 GB por US$ 40 a 48, más un servidor de pruebas) no cabe.

## Opciones

1. El plan previo.
2. Un VPS mediano para todo, con pruebas en la misma máquina.
3. Un VPS de 2 vCPU y 4 GB en el proveedor A, y en el proveedor B un VPS mínimo y el almacenamiento de objetos.

## Decisión

Opción 3.

- **Producción (A):** Caddy, `servidor` y PostgreSQL 18 con Docker Compose.
- **Respaldo (B):** cambios de la base archivados cada 5 minutos, copia completa semanal y diferencial diaria, cifrados antes de salir. Los archivos viven en B y se copian cada noche a A.
- **VPS mínimo (B):** ambiente de pruebas, destino del ensayo mensual de restauración y vigía que consulta a producción cada minuto.
- **Topes:** 24 + 5 + 7 + 3 + 2 = US$ 41, con 9 de holgura. **Todos por reconfirmar:** solo hay extractos de comparadores.

## Consecuencias

- A favor: todo dato está en dos proveedores; la restauración se ensaya lejos de los clientes.
- En contra: si el VPS cae, panel, web y envío al PSE se detienen hasta restaurar; los puestos de caja siguen vendiendo. Dos proveedores son dos subcontratados que declarar en el flujo transfronterizo (P-14), y el ensayo deja datos descifrados en B durante una hora.
- Fuera del tope: PSE, agentes, firma de Windows.
- Sin verificar: precios, pgBackRest, latencia desde Lima.

## Cómo se revierte

Crecer es cambiar de tamaño el VPS. Cambiar de proveedor es restaurar el último respaldo en otro y apuntar el dominio: el mismo guion del ensayo mensual.
