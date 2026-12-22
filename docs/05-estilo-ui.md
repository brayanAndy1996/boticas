# 05 · Estilo y experiencia de uso

*2026-12-22. Estado: **propuesto, pendiente de aprobación del usuario**. Pantallas: [Estilo de la app de boticas](https://claude.ai/artifact/JetpKpFK3aM5ZwZgNXy4mq) (privado del usuario). Este archivo es la referencia para programar; si difiere del lienzo, manda lo último que apruebe el usuario.*

Origen: dos referencias del usuario (planificador de comidas y tienda de frutas): fondo claro, verde, tarjetas muy redondeadas, imagen de producto grande y botón redondo oscuro.

## Colores

| Nombre | Valor | Uso |
| --- | --- | --- |
| Fondo | `#F4F8F3` | Lienzo de todas las pantallas |
| Tarjeta | `#FFFFFF` | Contenido y campos |
| Tinta / apoyo | `#14241C` / `#4F6158` | Texto principal / secundario |
| Línea | `#DCE7DE` | Bordes y separadores |
| Verde hoja | `#17784E` | Acción principal y selección |
| Bosque | `#0E4534` | Botón redondo, menú lateral, pestaña activa |
| Verde gráfico | `#3DAE74` | Barras y gráficos. No usar para texto |
| Menta / menta media | `#E3F4E8` / `#BDE5CB` | Fondo de envases y etiquetas |
| Coral | `#B5382A` sobre `#FDE8E3` | Bloqueo |
| Azul | `#2A5CAD` sobre `#E5EEFC` | Químico farmacéutico |
| Ámbar | `#6E4A00` sobre `#FFF2CE`; relleno `#F5C043` | Aviso y vencimientos |

El texto se midió en 4.5:1 o más sobre su fondo.

## Reglas

1. **Cuatro respuestas, siempre iguales:** bloqueo (coral), necesita al QF (azul), aviso (ámbar), correcto (verde). Con icono, título y texto; nunca solo por el color. El bloqueo dice qué falta, quién lo resuelve y la norma (RNF-09).
2. **El azul es exclusivo del QF.** No se usa para otras acciones.
3. **Un dibujo por forma farmacéutica** (`docs/diseno/envases/`), no fotos. El color del envase ayuda a distinguir, pero no significa nada.
4. **Selector de presentación** (caja, blíster, unidad) siempre visible en la línea de venta, sin abrir otra pantalla.
5. **Conteo a ciegas:** el saldo esperado se muestra al terminar.
6. **El estado de conexión no interrumpe:** etiqueta en la cabecera, sin ventanas emergentes.
7. **Una sola acción principal por pantalla**, en verde hoja y abajo.

## Medidas

- Letra: Figtree, cifras tabulares. Importe 44, título 28, sección 20, texto 16, apoyo 14. Nada por debajo de 14 en escritorio ni de 13 en celular.
- Radios: campos 14, tarjetas 22, paneles 30, botones y etiquetas redondos.
- Toque mínimo: 44 px. Botón principal: 52 a 60 px de alto.
- Celular: barra inferior de cinco posiciones con escanear al centro. Escritorio: menú lateral de 96 px, contenido y panel derecho de 340 a 400 px para la tarea en curso.

## Pantallas diseñadas

| Dónde | Pantallas |
| --- | --- |
| Celular | Inicio del dueño, productos, por vencer, recibir compra, contar inventario, temperatura y alertas |
| Escritorio | Caja, aprobar receta, panel del dueño, inventario y lotes |

Pendientes de diseñar: ingreso, cierre de caja, notas de crédito, configuración, reporte de precios a DIGEMID, impresión de boleta y rótulo.
