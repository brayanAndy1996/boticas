# Backlog hasta el piloto

*Paso 0.5. Corte: 2026-12-22. Estado: **aprobado por el usuario (puerta 3), 2026-12-22**. Los RF, PL y casos de oro (CO) están en `02-requerimientos.md`; las preguntas P-NN, en `01-definiciones-base.md`, sección 10; los módulos M-NN, en `03-arquitectura.md`, sección 1.2.*

## 1. Tamaño, sin adornos

**47 specs: 29 de nivel A, 4 de nivel B, 14 de nivel C y ninguna de nivel D.** Por tamaño: 5 S, 30 M y 12 L. Es mucho para una sola persona: las 33 specs A y B se aprueban una por una, y las 29 A llevan además escenarios ocultos y ataque. La sección 7 dice qué se puede fusionar o recortar.

Cubren los 83 RF del MVP y los 7 PL del piloto, cada uno con una sola spec responsable principal.

### Decisiones de la puerta 3 (2026-12-22)

1. Se aprueba el orden completo, pero solo hay compromiso **hasta el hito 3**. Los hitos 4 a 7 se revisan al cerrarlo, con lo aprendido.
2. Al cerrar el hito 3 se hace un **ensayo en la botica**, en paralelo con su sistema actual, sin recetas, sin datos de clientes y con el PSE en pruebas.
3. Se unen 026 con 027 y 038 con 039. Los números 027 y 039 quedan sin uso; no se renumera.
4. No se recortan las specs críticas.
5. Mientras no haya QF, las reglas sanitarias con dos lecturas se programan con vigencia y con la **lectura más estricta** activa (sección 6).
6. Cada spec se aprueba por separado antes de escribir su código: esta puerta no las aprueba.

## 2. Cómo leer las tablas

- **RF y PL**: solo los que la spec tiene como responsable principal. Otras specs pueden usarlos.
- **Tam.**: S, M o L, relativo entre specs. No es una estimación de tiempo. Si el plan de una L no cabe en unas 900 palabras, se divide antes de aprobarla.
- **(diseñar)**: pantalla sin diseño aprobado; su diseño es la primera tarea de esa spec y el usuario lo aprueba. Las demás ya están en `05-estilo-ui.md`.
- **Qué la bloquea**:
  - *No empieza*: sin la respuesta no se escribe la spec.
  - *No cierra*: se construye, pero no se da por terminada.
  - *Confirmar*: se avanza con el caso propuesto y se corrige si la respuesta difiere.
  - *Dos lecturas*: ver la propuesta de la sección 6.
  - *Piloto*: no frena el desarrollo, sí la instalación en la botica (ajuste 4).
- Las reglas (A) van separadas de sus pantallas (C), como pide `03-arquitectura.md`, sección 1.2.
- Toda spec que crea una operación nueva en el puesto la agrega a la prueba de sincronización de la 002.

## 3. Specs

### Hito 1 · Cimientos (002 a 009)

| Spec | Nivel | Tam. | Módulos | RF y PL | Depende de | Pantallas | Qué la bloquea |
|---|---|---|---|---|---|---|---|
| 002 Prueba de sincronización | A | L | M-04 (parte) | - (base de RF-055) | 001 | - | Nada |
| 003 Aislamiento entre empresas | A | M | M-01 (parte) | PL-02 | 002 | - | Nada |
| 004 Usuarios, sesiones y permisos | A | M | M-02 | RF-007, RF-008 | 003 | - | Nada |
| 005 Bitácora y acceso de soporte | A | M | M-03 (parte), M-01 (parte) | RF-012, RF-013, PL-09 | 004 | - | Nada |
| 006 Equipos: alta, baja y recuperación | A | M | M-04 (parte) | - (base de RF-055 y PL-10) | 002, 005 | - | Nada |
| 007 Archivos privados y títulos del personal | A | S | M-34 (parte) | RF-011 | 005 | - | Nada |
| 008 Alta de empresa, ingreso y configuración | C | L | M-33 (parte), M-34 (parte) | RF-001, RF-005, PL-01 | 004, 006, 007 | Ingreso (diseñar), configuración con usuarios y equipos (diseñar) | Nada |
| 009 Servidor de pruebas e instalador | C | M | - (despliegue) | - | 002; conviene tras 008 | - | Usuario: contratar el servidor de pruebas (D-09) |

### Hito 2 · Catálogo e inventario (010 a 019)

| Spec | Nivel | Tam. | Módulos | RF y PL | Depende de | Pantallas | Qué la bloquea |
|---|---|---|---|---|---|---|---|
| 010 Reglas con vigencia | A | M | M-05 | RF-003, PL-08 | 005 | - | Nada |
| 011 Producto, presentaciones y clasificación | A | M | M-15, M-06 (parte) | RF-015, RF-016, RF-019, RF-020 | 010 | - | Piloto: P-10, lista de controlados (usuario, consulta a DIGEMID); P-02 (QF) |
| 012 Catálogo de DIGEMID | A | M | M-17 (parte) | RF-017 | 007, 011 | - | **No empieza:** P-10, de dónde se baja y qué formato tiene (usuario, consulta a DIGEMID) |
| 013 Pantallas de productos | C | M | M-26, M-25 (parte) | RF-014, RF-018, RF-021, RF-023 | 008, 011 | Productos (celular), ficha de producto (diseñar) | Nada |
| 014 Partidas, saldo y salida por vencimiento | A | L | M-06 (parte) | RF-038, RF-039, RF-053 | 002, 011 | - | Confirmar: CO-04 y CO-05 (dueño) |
| 015 Vencimiento e inmovilización | A | M | M-06 (parte) | RF-041, RF-042 | 010, 014 | - | Dos lecturas: P-09 (QF). Piloto: P-02 |
| 016 Costo real por unidad mínima | A | S | M-08 | RF-029 | 014 | - | Confirmar: ejemplo de compra con bonificación (dueño o contador) |
| 017 Recepción de compras y proveedores | C | L | M-27 | RF-025, RF-026, RF-027, RF-034 | 009, 013, 015, 016 | Recibir compra (celular), proveedores (diseñar), recepción en el puesto (diseñar) | Confirmar: factura de compra real (dueño) |
| 018 Importación desde Excel | A | M | M-17 (parte) | RF-004 | 007, 016, 017 | - | Confirmar: un Excel real de la botica (dueño) |
| 019 Pantallas de inventario y carga inicial | C | M | - (pantallas de M-06 y M-17) | - | 018 | Inventario y lotes (escritorio), importación (diseñar) | Nada |

### Hito 3 · Primera venta (020 a 028)

| Spec | Nivel | Tam. | Módulos | RF y PL | Depende de | Pantallas | Qué la bloquea |
|---|---|---|---|---|---|---|---|
| 020 Importes, IGV, redondeo y pagos | A | L | M-09 | RF-022, RF-076, RF-077, RF-086, RF-087 | 010, 011 | - | **No empieza:** P-04 y P-05 (contador), P-03 (dueño, contador). Confirmar: P-19, bolsas (contador) |
| 021 Turno de caja | A | M | M-12 | RF-075 | 005, 020 | - | Confirmar: CO-01 y CO-02 (dueño) |
| 022 Comprobantes: series, contenido y umbrales | A | L | M-10 (parte) | RF-002, RF-080, RF-082 | 006, 020 | - | **No empieza:** P-08 (usuario con los PSE), P-03 (dueño, contador), P-07 (contador) |
| 023 Envío al PSE y conservación | A | M | M-10 (parte) | RF-081, RF-133 | 007, 022 | - | **No empieza:** P-08 (PSE). Confirmar: P-19, años (contador) |
| 024 Boleta diaria | A | M | M-10 (parte) | RF-083 | 021, 022 | - | **No empieza:** P-06 y P-07 (contador) |
| 025 Venta completa, con y sin internet | A | L | M-04 (parte) | RF-055 | 015, 021, 023, 024 | - | Confirmar: CO-08, saldo negativo con aviso (dueño) |
| 026 Pantallas de venta y cierre de caja | C | L | M-25 (parte), M-31 | RF-052, RF-056, RF-078, RF-111 | 008, 013, 021, 025 | Caja (escritorio), cierre de caja (diseñar), retiros y gastos (diseñar) | Nada |
| 028 Impresión de boleta y rótulo | C | M | M-28 | RF-054 | 022, 026 | Boleta y rótulo impresos (diseñar) | No cierra: P-18, equipo y ticketera (dueño); P-08, contenido de la boleta (PSE). Dos lecturas: P-13 (QF) |

### Hito 4 · Venta con receta (029 a 032)

| Spec | Nivel | Tam. | Módulos | RF y PL | Depende de | Pantallas | Qué la bloquea |
|---|---|---|---|---|---|---|---|
| 029 Turno del QF | A | M | M-13 (parte) | RF-009, RF-010 | 004, 006, 010 | - | Piloto: P-02 (QF) |
| 030 Registro y custodia de recetas | A | M | M-14 | RF-059, RF-064 | 005, 007, 011 | - | Dos lecturas: P-12 (QF, DIRIS). Piloto: P-02 |
| 031 Aprobación del QF y entrega | A | L | M-13 (parte) | RF-060, RF-061, RF-062, RF-063 | 026, 029, 030 | - | Dos lecturas: P-11 y P-12 (QF, DIRIS). Piloto: P-02 |
| 032 Pantallas de receta | C | M | - (pantallas de M-13 y M-14) | - | 031 | Aprobar receta (escritorio), registro de receta (diseñar), turno del QF (diseñar) | Nada |

### Hito 5 · Corregir, contar y fijar precios (033 a 037)

| Spec | Nivel | Tam. | Módulos | RF y PL | Depende de | Pantallas | Qué la bloquea |
|---|---|---|---|---|---|---|---|
| 033 Notas de crédito, bajas de comprobante y devoluciones | A | L | M-11 | RF-057, RF-084, RF-085 | 025 | - | **No empieza:** ejemplo real de nota de crédito (contador). Piloto: P-02 |
| 034 Conteo y ajustes | A | M | M-07 | RF-044, RF-045 | 006, 015 | - | Confirmar: CO-09 (dueño). Piloto: R-01 (QF) |
| 035 Pantallas de notas de crédito y devoluciones | C | S | - (pantallas de M-11) | - | 026, 033 | Notas de crédito (diseñar), devoluciones (diseñar) | Nada |
| 036 Pantallas de conteo y acta de baja | C | M | M-29 | RF-048 | 017, 034 | Contar inventario (celular), conteo en el puesto (diseñar), acta de baja (diseñar) | Piloto: P-02 (QF) |
| 037 Precios, márgenes y lista comparativa | C | M | M-30, M-35 | RF-090, RF-091, RF-092 | 013, 017 | Precios y márgenes (diseñar), etiquetas y lista impresa (diseñar) | Nada |

### Hito 6 · Cumplimiento y panel (038 a 045)

| Spec | Nivel | Tam. | Módulos | RF y PL | Depende de | Pantallas | Qué la bloquea |
|---|---|---|---|---|---|---|---|
| 038 Libro de ocurrencias, expedientes, SRA y plazos | A | L | M-03 (parte), M-16 | RF-028, RF-103, RF-108, RF-109, RF-112 | 015, 029, 030 | - | Piloto: P-02 (QF), P-14 (abogado) |
| 040 Temperatura e incidencias | C | S | M-32 | RF-101, RF-102 | 008, 015, 029 | Temperatura (celular), incidencia (diseñar) | Piloto: P-02 (QF) |
| 041 Rastreo de lotes y alertas | B | M | M-21 | RF-043, RF-110 | 017, 025 | Alertas (celular), rastreo de un lote (diseñar) | Piloto: P-02 (QF) |
| 042 Archivo de precios para DIGEMID | A | M | M-18 | RF-093, RF-094 | 012, 014, 037 | - | **No empieza:** P-10, plantilla vigente (usuario, consulta a DIGEMID) |
| 043 Avisos y recordatorios | B | M | M-22 | RF-040, RF-046, RF-049, RF-095 | 036, 042 | Por vencer (celular), avisos (diseñar) | Nada |
| 044 Pantallas de cumplimiento | C | M | - (pantallas de M-03, M-16 y M-18) | - | 038, 042 | Reporte de precios a DIGEMID (diseñar), libro, expedientes y SRA (diseñar) | Nada |
| 045 Panel del dueño y paquete de inspección | B | M | M-23 | RF-107, RF-129 | 026, 033, 040, 041, 043, 044 | Inicio del dueño (celular), panel del dueño (escritorio), paquete (diseñar) | Piloto: P-02, qué pide el inspector (QF) |

### Hito 7 · Listo para la botica (046 a 050)

| Spec | Nivel | Tam. | Módulos | RF y PL | Depende de | Pantallas | Qué la bloquea |
|---|---|---|---|---|---|---|---|
| 046 Consulta pública de comprobantes | A | S | M-19 | RF-088 | 023 | Consulta del cliente (diseñar) | Confirmar: si el PSE ya la ofrece (P-08) |
| 047 Exportación, entrega y eliminación de datos | A | L | M-20 | RF-132, RF-135, PL-11 | 031, 033, 036, 038 | Exportar (diseñar) | No cierra: P-14 (abogado) |
| 048 Actualización y vigilancia de equipos | B | M | M-24, M-33 (parte) | PL-07, PL-10 | 009, 026 | Panel del operador (diseñar) | Nada |
| 049 Producción y respaldo | A | M | - (despliegue) | - | 009, 048 | - | Usuario: contratar y aprobar el gasto (D-06, D-09) |
| 050 Piloto en la botica | C | M | - (puesta en marcha) | - | Todas | - | **No empieza:** P-01 y P-17 (dueño), P-02 (QF), P-14 (abogado), P-15 (usuario) |

## 4. La spec 002 y lo que queda asignado

### 4.1 Spec 002: prueba de sincronización

| Entra | No entra |
|---|---|
| Dos `puesto-sim`, un servidor y un transporte que corta, duplica y desordena de forma repetible | Pantallas, ventana de Tauri, instalador y celular |
| Una venta mínima con una partida, saldo por movimientos y serie propia por puesto (CO-08 A y B, sin el envío a SUNAT) | IGV, redondeo, medios de pago, boleta real, PSE y elección de partida por vencimiento |
| Matar el proceso en cada paso: nada se pierde ni se duplica | Conteo y ajustes (034); aquí solo se mide el desfase del reloj |
| Dos empresas de prueba: un puesto nunca recibe datos de la otra | Aislamiento de todas las tablas (003), usuarios y PIN (004) |
| Descarga de cambios sin saltos, aunque se guarden en desorden | Equipo clonado, copia restaurada, cambio de reloj y serie de reemplazo (006) |
| 48 horas sin conexión a 10 veces el ritmo, y medición local | La misma medición en el disco del servidor contratado (009) |

**Recibe de la 001**, que lo dejó fuera de su alcance: `puesto-nucleo`, `puesto-sim`, el paquete `puente-puesto`, el tipo `Operacion`, el generador `nueva-operacion`, el trabajo de mutantes y la ampliación del canario, que comprueba que las reglas automáticas sí detectan lo prohibido, para que cubra las piezas nuevas.

**Primera tarea:** decidir cómo escribe consultas un módulo (hallazgo de `bd`), porque aquí nace el primero, `mod-sincronizacion`.

**Al cerrar hay tres salidas:** pasa y se sigue; pasa con cambios y se actualizan los ADR; o falla y se revisa la arquitectura con el usuario antes de la 003.

### 4.2 Hallazgos pendientes

| Hallazgo | Spec | Por qué ahí |
|---|---|---|
| `Transaccion` de `bd` recibe texto y no permite consultas comprobadas al compilar | 002, primera tarea | Crea el primer `mod-*`; después habría que reescribir cada módulo |
| `object_store` arrastra `chrono`, sin mantenimiento | 007, primera tarea | Es la primera que guarda un archivo. La usan después 012, 018, 023, 030 y 047 |

### 4.3 Supuestos de `03-arquitectura.md`, sección 8.3

| Supuesto | Spec | Nota |
|---|---|---|
| 1 Precios y planes | 009 y 049 | La 001 solo mide los minutos de CI |
| 2 Compilar e instalar en Windows | 009 | La 001 lo pasó a despliegue |
| 3 PC y ticketera de la botica | 028 | Conviene probar la ticketera antes, apenas responda P-18 |
| 4 Lector de códigos en celulares | 017 | Necesita el servidor de la 009 |
| 5 PSE con numeración propia | 022 | Se comprueba al elegir PSE, antes de escribir la spec |
| 6 Equipo clonado, copia restaurada y reloj | 006 | **Cambia**: 8.3 decía 002. Se separa para que la 002 quepa |
| 7 pgBackRest mantenido | 049 | Conviene revisarlo ya en la 009, sin instalarlo |
| 8 Ritmo en el disco del servidor | 009 | **Cambia**: 8.3 decía 002, pero aún no habrá servidor contratado |
| 9 Latencia desde Lima | 009 | La 001 lo pasó a despliegue |
| 10 Tamaño de comprobantes y recetas | 050 | Primer mes del piloto |

## 5. Hitos

| Hito | Qué se podrá hacer o mostrar |
|---|---|
| 1 · Cimientos | Crear una botica de prueba con sus trabajadores, entrar desde la PC y el celular en una dirección de internet, y mostrar que dos cajas sin conexión no pierden ni duplican ventas simuladas |
| 2 · Catálogo e inventario | Cargar los productos y existencias de una botica desde su Excel, buscar un producto, recibir una compra con el celular y ver cada lote con su saldo y vencimiento |
| 3 · Primera venta | Vender sin receta en la PC de la botica, con y sin internet, cobrar en efectivo o Yape, imprimir la boleta, enviarla al ambiente de pruebas del PSE y cerrar la caja |
| 4 · Venta con receta | Registrar una receta, que el QF la apruebe con su PIN y que nadie más pueda hacerlo |
| 5 · Corregir, contar y fijar precios | Anular con nota de crédito, aceptar una devolución, contar sin cerrar la botica, dar de baja vencidos y ver márgenes |
| 6 · Cumplimiento y panel | Registrar temperatura, alertas, ocurrencias y SRA, generar el archivo de precios para DIGEMID y ver la botica desde el celular del dueño |
| 7 · Listo para la botica | Actualizar las cajas a distancia, recuperar el servidor desde un respaldo, entregar los datos y empezar el piloto con ventas reales |

**La primera demostración útil para el dueño** es el final del hito 2; la de vender, el hito 3.

### La spec 050, piloto

No agrega funciones. Incluye instalar en la PC real, cargar existencias, capacitar, revisar cada día que ventas y comprobantes cuadren, un plan para volver al sistema anterior y criterios escritos para continuar o detenerse. Condiciones de entrada: ninguna regla `pendiente QF` sin validar, contrato listo (P-14), restauración ensayada (049) y botica sin controlados (P-01).

## 6. Orden y bloqueos

**Camino crítico (14 specs):** 002, 003, 004, 005, 010, 011, 020, 022, 023, 025, 026, 031, 047 y 050. Atrasar una atrasa el piloto. Las demás tienen algo de holgura, pero también deben estar hechas antes de la 050.

| Si no responde | Se detiene | Puede avanzar |
|---|---|---|
| Contador (P-04, P-05, P-06, P-07 y el ejemplo de nota de crédito) | 020 y todo lo que depende de ella: 19 specs, con toda la venta | 28 specs: 002 a 019, 029, 030, 034, 036 a 038, 040 y 042 a 044 |
| PSE (P-08) | 022 y lo que depende de ella: 17 specs | Las 28 anteriores más 020 y 021 |
| QF (P-02 y las reglas `pendiente QF`) | Solo la 050 | Las otras 46, con riesgo de corregir después 011, 015, 028 a 034, 036 y 038 a 041 |
| DIGEMID (P-10) | 012 y 042 a 045, además de la 050 | Las otras 41. La 011 avanza con una lista de ejemplo |
| Dueño (P-03) | 020 y 022, igual que el contador | Las mismas 28. P-01 y P-17 no frenan specs, pero pueden cambiar el alcance: conviene preguntarlas hoy |
| Abogado (P-14) | El cierre de 047 y el inicio de 050 | Todo lo demás |

**Primeros bloqueos, por orden de llegada:** P-10 en la 012; P-03, P-04 y P-05 en la 020; P-08 y P-07 en la 022.

**Decidido en la puerta 3:**

- *Dos lecturas sin QF* (P-09, P-11, P-12, P-13): programar la regla con vigencia y dejar activa la lectura más estricta: el envase "vence 12/2026" se bloquea desde el 1/12/2026; el último día de la receta no cuenta; el QF no aprueba sin internet; el blíster entero también lleva rótulo; la receta común se guarda un año. Si el prescriptor no escribió la vigencia, no se vende hasta tener respuesta. `02-requerimientos.md` pide no programar hasta elegir; esto lo relaja solo para reglas sanitarias. Aprobado.
- *PSE sin elegir*: empezar la 022 con un PSE simulado rompería D-11 y arriesga rehacer 022, 023 y 028. No se hace.

## 7. Qué fusionar o recortar

En orden de preferencia. Las filas 1 y 2 están **aplicadas**; las demás se reconsideran al cerrar el hito 3, si hace falta.

| N.º | Cambio | Specs | Qué se pierde |
|---|---|---|---|
| 1 | Fusionar 026 con 027 (**aplicado**) | 48 | Nada en funciones; la revisión es más larga |
| 2 | Fusionar 038 con 039 (**aplicado**) | 47 | Nada en funciones; un ataque para dos temas de plazos |
| 3 | Fusionar 014 con 015 | 46 | Menos espacio para el fallo 3 (vender un vencido). Puede no caber en una conversación |
| 4 | Fusionar 035 con 036 | 45 | La pantalla de conteo pasa a esperar al contador, que hoy no la frena |
| 5 | Bajar 016 a B y unirla a 017 | 44 | Escenarios ocultos y ataque del costo. Se compensa revisando márgenes a mano cada mes |
| 6 | Bajar 042 a B | 44 | Escenarios ocultos y ataque del archivo a DIGEMID. Se revisa a mano antes de cada envío |
| 7 | Hacer 045 durante el piloto (RF-107 y RF-129, ambos "importante") | 43 | El dueño no ve la botica desde su celular al inicio, y ante una inspección los registros se reúnen pantalla por pantalla |
| 8 | Quitar 046 si el PSE elegido ya ofrece la consulta pública | 42 | Marca propia y control; se depende del PSE. Hay que comprobar que conserve al menos 1 año |
| 9 | Partir 047: exportar (RF-132) antes; entrega y eliminación (RF-135, PL-11) durante el piloto | 42 | Si la botica se retira pronto, el operador entrega y elimina a mano, con más riesgo |

Con todo aplicado quedan **42 specs: 25 A, 5 B y 12 C**. Las filas 5 a 9 cambian decisiones ya aprobadas y necesitan un sí expreso.

**Aprobado, sin recortar:** al cerrar el hito 3, ensayar en la botica en paralelo con su sistema actual, sin recetas, sin datos de clientes y con el PSE en pruebas. Da comentarios reales mucho antes; cuesta doble registro al personal y no reemplaza al piloto.

**No se recorta:** 002 a 006, 015, 020, 022, 023, 025, 031 y 049. Son las que evitan los cinco peores fallos.

## 8. Después del piloto

- **Antes de vender a más boticas:** controlados (registro, venta, libro, balance y bajas); planes, cobro y suspensión del servicio; alta por el propio cliente.
- **Segunda etapa:** prueba gratis, genéricos esenciales, compras avanzadas y canjes, varios locales, delivery, reclamos, documentos de calidad, historial de clientes y contabilidad.
- **Tercera etapa:** servicios de la botica y mejoras de clientes, receta y precios.

Si la botica piloto no es microempresa (P-17), los genéricos esenciales suben al piloto y este backlog se revisa.
