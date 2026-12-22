# 03 · Arquitectura

*Paso 0.2 (Riesgo del dominio). Corte: 2026-12-22. Estado: **propuesto, pendiente de la puerta 2**.*

## 1. Riesgo del dominio

### 1.1 Las cuatro preguntas, para una botica

1. **Resultado incorrecto.** ¿Un error produce un importe, IGV, saldo, costo, plazo, clasificación sanitaria o documento legal equivocado? Ejemplos: base de S/ 1.70 en vez de 1.69; un producto con receta marcado como "sin receta"; un rótulo con otro lote.
2. **Exposición.** ¿Un error puede mostrar datos o credenciales a quien no corresponde? Ejemplos: recetas de otra empresa; el contador ve pacientes; el PIN del QF aparece en un registro de errores.
3. **Difícil de notar.** ¿El personal seguiría trabajando sin darse cuenta? Ejemplos: un puesto de caja que no se enteró de un lote inmovilizado; un céntimo por boleta; una bitácora que dejó de guardar.
4. **Muchas combinaciones.** ¿Hay muchas entradas posibles o varias personas y equipos a la vez? Ejemplos: tres presentaciones por varias partidas; dos puestos sin internet; un Excel hecho a mano.

**Nivel:** A, sí a la 1 o la 2 y al menos otra. B, otra combinación con dos o más sí. C, un sí. D, ninguno.

**Dos criterios para no inflar los niveles:**

- La pregunta 1 se responde donde el resultado **nace**, no donde se muestra. El panel que suma ventas ya calculadas no hereda el nivel del cálculo.
- Las pantallas de un módulo A van en specs aparte, de nivel C o D: solo piden datos y muestran la respuesta de la regla. Si una pantalla decide algo, ese algo está en el lugar equivocado.

### 1.2 Mapa de módulos

Las columnas 1 a 4 son las preguntas. El nivel es tentativo: se confirma en cada spec. Cada RF y PL aparece una sola vez, en el módulo donde vive su regla principal.

**Nivel A (20)**

| ID | Módulo | RF y PL | 1 | 2 | 3 | 4 | Razón |
|---|---|---|---|---|---|---|---|
| M-01 | Aislamiento entre empresas y acceso de soporte | PL-02, PL-09 | no | sí | sí | sí | Es el peor defecto posible y nadie lo ve desde su botica |
| M-02 | Usuarios, sesiones y permisos | RF-007, RF-008 | no | sí | sí | sí | Un permiso de más no da error; hay muchos cruces de rol y acción |
| M-03 | Bitácora y libro de ocurrencias inalterables | RF-012, RF-013, RF-103 | sí | sí | sí | no | Son prueba en una inspección; una falta se descubre tarde |
| M-04 | Sincronización y operación sin internet | RF-055 | sí | sí | sí | sí | Duplicados, desorden, relojes y cortes; decide qué dato llega a cada equipo |
| M-05 | Reglas con vigencia | RF-003, PL-08 | sí | no | sí | sí | Una regla mal fechada altera cálculos en todas las empresas |
| M-06 | Partidas, vencimiento y saldo | RF-020, RF-038, RF-039, RF-041, RF-042, RF-053 | sí | no | sí | sí | Decide qué se puede vender y de qué partida sale |
| M-07 | Conteo y ajustes | RF-044, RF-045 | sí | no | sí | sí | Se cuenta mientras otros puestos venden, incluso sin internet |
| M-08 | Costo real por unidad mínima | RF-029 | sí | no | sí | sí | La bonificación y las divisiones inexactas desvían el margen sin aviso |
| M-09 | Importes, IGV, redondeo y pago mixto | RF-022, RF-076, RF-077, RF-086, RF-087 | sí | no | sí | sí | Un céntimo por venta no se ve y se repite en cada comprobante |
| M-10 | Comprobantes: series, umbrales, envío y conservación | RF-002, RF-080, RF-081, RF-082, RF-083, RF-133 | sí | sí | sí | sí | Documento legal con numeración, plazos y datos del cliente |
| M-11 | Correcciones: notas de crédito, bajas de comprobante y devoluciones | RF-057, RF-084, RF-085 | sí | no | sí | sí | Una corrección toca comprobante, existencias y dinero a la vez |
| M-12 | Cierre del turno de caja | RF-075 | sí | no | sí | sí | Un error del sistema parece un faltante del cajero |
| M-13 | Turno del QF y aprobación de recetas | RF-009, RF-010, RF-060, RF-061, RF-062, RF-063 | sí | sí | sí | sí | Protege al paciente; la credencial del QF no se puede prestar ni heredar |
| M-14 | Custodia de recetas | RF-059, RF-064 | sí | sí | sí | no | Dato de salud: una fuga o un archivo perdido no se nota |
| M-15 | Clasificación sanitaria del producto | RF-015, RF-016, RF-019 | sí | no | sí | sí | De ella dependen la receta, el bloqueo de controlados y las alternativas |
| M-16 | Expedientes, SRA y plazos | RF-028, RF-108, RF-109, RF-112 | sí | sí | sí | sí | Plazos legales con hora de Lima y datos de salud en la SRA |
| M-17 | Importación desde Excel y catálogo de DIGEMID | RF-004, RF-017 | sí | sí | sí | sí | Miles de filas ajenas; un archivo malicioso puede leer el servidor |
| M-18 | Archivo de precios para DIGEMID | RF-093, RF-094 | sí | no | sí | sí | Declaración oficial con cientos de filas que nadie revisa una por una |
| M-19 | Consulta de comprobantes por el cliente final | RF-088 | no | sí | sí | no | Es la única puerta pública y sin usuario |
| M-20 | Exportación, entrega y eliminación de datos | RF-132, RF-135, PL-11 | sí | sí | sí | sí | Un archivo puede llevar pacientes o fórmulas; eliminar no tiene vuelta |

**Nivel B (4)**

| ID | Módulo | RF y PL | 1 | 2 | 3 | 4 | Razón |
|---|---|---|---|---|---|---|---|
| M-21 | Rastreo de lotes y alertas | RF-043, RF-110 | no | no | sí | sí | Consulta y llama a M-06 para inmovilizar. Pedir ataque en un punto: comparar códigos de lote |
| M-22 | Avisos y recordatorios | RF-040, RF-046, RF-049, RF-095 | no | no | sí | sí | Nadie extraña un aviso que no salió; dependen de fechas y mínimos por producto |
| M-23 | Panel del propietario y paquete de inspección | RF-107, RF-129 | no | no | sí | sí | Reúnen datos ya calculados; el riesgo es que falte uno |
| M-24 | Actualización de equipos | PL-07 | no | no | sí | sí | Conviven versiones. Pedir ataque en un punto: actualizar con envíos pendientes |

**Nivel C (9)**

| ID | Módulo | RF y PL | 1 | 2 | 3 | 4 | Razón |
|---|---|---|---|---|---|---|---|
| M-25 | Pantalla de venta y búsqueda | RF-018, RF-052, RF-056, RF-111 | no | no | no | sí | Muchas formas de buscar, pero el resultado está a la vista |
| M-26 | Registro de producto | RF-014, RF-021, RF-023 | sí | no | no | no | Un campo errado se ve en la ficha |
| M-27 | Recepción y proveedores | RF-025, RF-026, RF-027, RF-034 | sí | no | no | no | Controles simples, con el documento delante |
| M-28 | Rótulo | RF-054 | sí | no | no | no | Imprime lo que ya decidió M-06 |
| M-29 | Acta de baja de mercadería | RF-048 | sí | no | no | no | Se lee y firma antes de archivar |
| M-30 | Precios y márgenes | RF-090, RF-091 | sí | no | no | no | Costo, precio y margen se ven juntos; el costo viene de M-08 |
| M-31 | Retiros y gastos menores | RF-078 | sí | no | no | no | Un importe por registro, con responsable |
| M-32 | Temperatura e incidencias | RF-101, RF-102 | sí | no | no | no | Comparación con un rango, visible al registrar |
| M-33 | Alta de empresas y vigilancia técnica | PL-01, PL-10 | no | no | sí | no | Un puesto que dejó de enviar no se queja |

**Nivel D (2)**

| ID | Módulo | RF y PL | 1 | 2 | 3 | 4 | Razón |
|---|---|---|---|---|---|---|---|
| M-34 | Ficha del local, módulos y documentos del personal | RF-001, RF-005, RF-011 | no | no | no | no | Formularios; el bloqueo de controlados está en M-15 |
| M-35 | Lista comparativa de precios por DCI | RF-092 | no | no | no | no | Ordena e imprime precios ya aprobados y grupos ya hechos |

**Lectura del resultado.** Son 20 A, 4 B, 9 C y 2 D. La proporción de A es alta para una sola persona. No se bajó ninguno por comodidad, pero sí se redujo su tamaño: cada módulo A contiene reglas, no pantallas. El mutation testing se limita al núcleo de reglas (ajuste 5 de `04-metodologia.md`), que aquí significa M-05 a M-09, M-12, M-13, M-15, M-18 y los plazos de M-10, M-11 y M-16. Si hiciera falta recortar costo, los candidatos a B son M-08 y M-18, porque el piloto puede revisarlos a mano cada mes. Esa excepción la decide el usuario.

### 1.3 Los cinco peores fallos del piloto

| N.º | Fallo | Consecuencia para la botica | Qué lo evitaría | Módulos |
|---|---|---|---|---|
| 1 | Una empresa, un enlace público o un soporte sin autorización ve recetas o ventas ajenas | Datos de salud expuestos, 48 horas para avisar a la autoridad y a los afectados; no avisar llega a 50 UIT (S/ 275,000) | Aislamiento impuesto también en la base de datos, prueba de todas las tablas y accesos en cada publicación, enlaces imposibles de adivinar | M-01, M-02, M-14, M-19 |
| 2 | Se pierden o duplican ventas al reconectar, al dañarse un equipo o al restaurar el servidor | Saldos, turno de caja y comprobantes dejan de cuadrar; una factura enviada tras 3 días no vale como electrónica | Operación completa con código único, reenvío sin efecto, contador de envíos pendientes, serie nueva para el equipo de reemplazo y ensayo mensual de restauración | M-04, M-10, M-24 |
| 3 | Se vende un producto vencido, inmovilizado o con alerta | Daño al paciente; 3 UIT (S/ 16,500) o cierre | Vencimiento calculado en el propio equipo, descarga que no salta cambios, aviso con los puestos que aún no recibieron la inmovilización | M-04, M-06, M-21 |
| 4 | Sale un medicamento con receta sin aprobación válida, o un controlado entra como producto común | Daño al paciente; 1 UIT (S/ 5,500) por entregar sin receta o sin aprobación del QF; con controlados, de S/ 275 a S/ 275,000 | PIN propio del QF en cada aprobación, regla repetida en el servidor, ningún producto se vende sin condición de venta, lista de controlados vigente y validada por un QF | M-13, M-15, M-02 |
| 5 | IGV, numeración o plazo mal calculado en todos los comprobantes | Cientos de documentos errados antes de notarlo, notas de crédito una por una y declaración incorrecta | Casos de oro validados por el contador antes de programar, decimal exacto, reglas con vigencia y revisión diaria del total de ventas contra el de comprobantes | M-05, M-09, M-10 |

El fallo 3 no se elimina del todo: un puesto sin internet no puede enterarse de una inmovilización nueva. El sistema debe decir qué puestos siguen sin saberlo, para que alguien avise en persona y retire el producto del estante.

### 1.4 Orden de construcción sugerido

Primero lo que puede cambiar la arquitectura; después, lo que otros necesitan. "Depende de" indica qué debe estar cerrado antes.

| Paso | Módulos | Depende de | Por qué aquí |
|---|---|---|---|
| 1 | Montaje de la fábrica (spec 001) | - | Lo pide la metodología |
| 2 | **Spec 002: prueba de sincronización** con dos puestos de caja y un servidor (parte de M-04) | 1 | Ajuste 3. Usa lo mínimo de partida, saldo y serie, y dos empresas de prueba |
| 3 | M-01, M-02, M-03, M-34 y el alta de M-33 | 2 | Todo lo demás guarda datos con empresa, usuario y bitácora |
| 4 | M-05, M-15, M-26 y el catálogo de DIGEMID de M-17 | 3 | Reglas y catálogo antes que operaciones |
| 5 | M-06, M-08, M-27 y la importación desde Excel de M-17 | 4 | Sin partidas no hay venta ni dónde cargar las existencias iniciales |
| 6 | M-09, M-10, M-12, M-31, M-25, M-28 | 5 | Primera venta completa sin receta. Requiere elegir PSE y las respuestas del contador |
| 7 | M-14, M-13 | 6 | Venta con receta |
| 8 | M-11, M-07, M-29, M-30 | 6 | Corregir, contar y dar de baja |
| 9 | M-24, M-20 y la vigilancia de M-33 | 7, 8 | Obligatorios antes de instalar en la botica real |
| 10 | M-16, M-21, M-32, M-18, M-22 | 7, 8 | Cumplimiento sanitario; sin validar por un QF quedan como `pendiente QF` |
| 11 | M-19, M-23, M-35 | 9, 10 | Consultas sobre datos ya firmes |

M-04 no termina en el paso 2: cada módulo que crea operaciones agrega las suyas a la misma prueba. Si la spec 002 falla, se revisa la arquitectura antes del paso 3.

### 1.5 Dudas que este análisis dejó abiertas

| N.º | Duda | Propuesta para la puerta 2 |
|---|---|---|
| R-01 | Inmovilizar impide ajustar, pero un conteo puede hallar un faltante en una partida inmovilizada, y dar de baja un lote vencido también es una salida (RF-042, RF-044, RF-048) | El acta registra la diferencia y espera al QF; la baja de mercadería autorizada por el QF sí se permite |
| R-02 | RF-041 pide pasar el lote vencido a la zona de bajas "sin intervención". Si eso fuera un movimiento, dos equipos sin internet lo harían dos veces | Tratarlo como estado calculado por fecha, sin movimiento hasta el acta |
| R-03 | RF-012 no permite borrar registros, pero PL-11 y los derechos del paciente obligan a eliminar datos | La bitácora guarda la referencia a la persona, no su nombre ni sus datos de salud |
| R-04 | La diferencia de P-04 no es siempre de S/ 0.01: 100 líneas de S/ 0.10 dan IGV 1.53 sobre el total y 2.00 por línea | Enviar este ejemplo al contador |
| R-05 | RF-055 permite cobrar sin internet, pero un puesto puede ignorar que un QF fue desactivado o que una regla cambió | Aceptar con observación y avisar; nunca rechazar la venta ya ocurrida |
