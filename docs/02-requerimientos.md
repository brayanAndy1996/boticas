# 02 · Requerimientos

*Paso 0.1 (Descubrimiento). Corte: 2026-12-22. Estado: **aprobado por el usuario (puerta 1), 2026-12-22**.*

**Fuente única** de normas, multas, justificaciones y enlaces: `reports/Requerimientos de software para boticas Perú.md` (RF, sección 4) y `reports/Arquitectura y tecnologías del SaaS para boticas.md` (PL, sección 11). Los términos se definen en `01-definiciones-base.md`, sección 3; las preguntas P-NN y supuestos S-NN, en sus secciones 9 y 10.

Secciones: 1 RF del MVP · 2 PL · 3 RF posteriores · 4 Historias · 5 No funcionales · 6 Casos de oro

## 1. RF del MVP (83)

Cada fila completa "El sistema debe...". Prioridad: **I** imprescindible, **M** importante. **(PC)**: la norma o el dato de base sigue por confirmar.

### 1.1 Configuración y perfil

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-001 | Guardar los datos declarados a la autoridad y, al cambiar uno, avisar que se comunica antes de aplicarlo | I |
| RF-002 | Registrar el régimen tributario y permitir emitir solo los comprobantes de ese régimen (PC) | I |
| RF-003 | Aplicar cada regla, tasa, plazo y lista según su fecha de vigencia, sin alterar lo ya registrado | I |
| RF-004 | Importar desde Excel productos, precios, proveedores y existencias con lote y vencimiento, y listar las filas incompletas sin cargarlas | I |
| RF-005 | Encender o apagar módulos por local y no pedir los datos de los apagados. En el MVP, controlados, delivery y servicios están apagados y no se pueden encender | M |

### 1.2 Usuarios, permisos y auditoría

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-007 | Dar a cada trabajador un usuario propio con uno o más roles, y poder desactivarlo de inmediato | I |
| RF-008 | Dar por separado los permisos de vender, anular, descontar (con tope), cambiar precios, ajustar existencias, ver costos y consultar recetas | I |
| RF-009 | Registrar ingreso, salida, ausencia y reemplazo del DT y del QF asistente, y mostrar siempre quién es el QF responsable | I |
| RF-010 | Impedir el cierre de una venta con receta si no hay turno de QF abierto, y avisar al propietario | I |
| RF-011 | Pedir el título o certificado de estudios antes de asignar los roles de QF o técnico | M |
| RF-012 | Conservar en toda corrección el dato original, el nuevo, usuario, fecha y motivo, sin permitir borrar registros | I |
| RF-013 | Guardar al menos 2 años quién ingresó y quién vio, cambió, eliminó, importó o exportó datos personales | I |

### 1.3 Catálogo de productos

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-014 | Registrar por producto nombre, DCI, concentración, forma, presentación, laboratorio, registro sanitario, código DIGEMID y código de barras; código SUNAT opcional | I |
| RF-015 | Exigir la condición de venta y no vender un producto que no la tenga | I |
| RF-016 | Reconocer si un producto está en una lista de controlados y, en el MVP, impedir registrarlo y venderlo, indicando el motivo (PC: lista vigente) | I |
| RF-017 | Traer cargado el catálogo de DIGEMID, mostrar la fecha de su última actualización y permitir renovarlo (PC) | I |
| RF-018 | Encontrar un producto por nombre comercial, DCI, laboratorio o código de barras, aun con el nombre incompleto | I |
| RF-019 | Agrupar los productos con igual DCI, concentración y forma, e identificar los genéricos en DCI | I |
| RF-020 | Manejar presentación caja, blíster y unidad de un producto, con equivalencia en unidad mínima y precio propio | I |
| RF-021 | Registrar el rango de conservación de cada producto y marcar los de cadena de frío (2 a 8 °C) | I |
| RF-022 | Definir por producto si es gravado o inafecto, con documento de sustento y vigencia, sin cargar una lista por defecto (PC) | I |
| RF-023 | Rechazar el registro de muestras médicas y de productos de rubros prohibidos | I |

### 1.4 Compras, recepción y proveedores

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-025 | Comparar lo recibido con el documento del proveedor y registrar producto, presentación, lote, vencimiento, registro sanitario, cantidad y condiciones de almacenamiento, incluida la cadena de frío | I |
| RF-026 | Rechazar el ingreso de mercadería sin lote o vencimiento, o ya vencida | I |
| RF-027 | Registrar problemas de embalaje, envase y sellos, y decidir si se acepta, se rechaza o se inmoviliza | I |
| RF-028 | Abrir un expediente ante un producto presuntamente falsificado, vencido, deteriorado o alterado, inmovilizarlo y contar 48 horas para avisar a la autoridad | I |
| RF-029 | Ingresar compras por cualquier presentación, con bonificaciones, y calcular el costo real por unidad mínima | I |
| RF-034 | Registrar RUC y autorización sanitaria de cada proveedor, y bloquear la recepción de medicamentos si falta | I |

### 1.5 Inventario, vencimientos y bajas de mercadería

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-038 | Llevar saldo y kardex por producto y lote, con documento, usuario, fecha y saldo de cada movimiento | I |
| RF-039 | Proponer en cada salida la partida que vence primero y pedir motivo si se elige otra | I |
| RF-040 | Avisar los lotes próximos a vencer con plazos que elige la botica, su cantidad y su costo en soles | I |
| RF-041 | Retirar de la venta el lote vencido sin intervención y pasarlo a la zona de bajas | I |
| RF-042 | Inmovilizar un lote observado: nadie lo vende, traslada ni ajusta hasta que un QF lo libere con motivo | I |
| RF-043 | Mostrar, a partir de un lote, el proveedor, la factura de compra y las ventas en que salió | I |
| RF-044 | Permitir conteos totales o por sección sin cerrar la botica, comparar con el saldo y emitir el acta con responsables | I |
| RF-045 | Exigir motivo y autorización para todo ajuste | I |
| RF-046 | Definir mínimos y máximos por producto y avisar al llegar al mínimo | M |
| RF-048 | Emitir el acta de baja con nombre, registro sanitario, laboratorio, lote, vencimiento, envases, unidades por envase, proveedor y documento de compra | I |
| RF-049 | Avisar antes de cumplir un año sin destruir los vencidos y registrar cada destrucción | I |

### 1.6 Punto de venta

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-052 | Registrar una venta con lector de código de barras, búsqueda o lista de productos frecuentes | I |
| RF-053 | Vender por presentación caja, blíster o unidad y descontar la cantidad exacta de la partida que corresponde | I |
| RF-054 | Generar el rótulo de lo vendido por unidad (botica y dirección, producto, laboratorio, concentración, vía, lote y vencimiento) y recordar que el corte del blíster con lote y vencimiento se vende al final | I |
| RF-055 | Vender, cobrar y descontar existencias sin internet, y completar los envíos al volver la conexión | I |
| RF-056 | Dejar en espera la venta que necesita al QF y seguir atendiendo otras | M |
| RF-057 | Registrar devoluciones de clientes con su causa e inmovilizar el producto hasta que un QF decida | I |

### 1.7 Receta y dispensación

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-059 | Registrar de la receta: prescriptor y colegiatura, paciente y edad, DCI, concentración, forma, dosis, duración, vía, fecha y vigencia | I |
| RF-060 | No cerrar la venta de un producto con receta si falta la receta o si pasó su vigencia | I |
| RF-061 | Exigir que un QF apruebe con su propia credencial cada producto con receta, y guardar nombre, fecha y hora | I |
| RF-062 | Mostrar al QF primero los genéricos en DCI equivalentes con precio y luego las demás opciones, registrar que informó al cliente y respetar "no sustituir" | I |
| RF-063 | Controlar entregas parciales de una receta y generar la anotación para el dorso | M |
| RF-064 | Archivar la receta común ligada a su venta durante 1 año como mínimo (PC) | I |

### 1.8 Turno de caja y medios de pago

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-075 | Abrir y cerrar turno de caja por usuario, y comparar lo contado con lo esperado en cada medio de pago | I |
| RF-076 | Aceptar varios medios de pago en una venta y guardar el número de operación de Yape, Plin y tarjeta | I |
| RF-077 | Redondear a favor del cliente solo la parte pagada en efectivo y registrar la diferencia | I |
| RF-078 | Registrar retiros de efectivo y gastos menores del turno, con responsable | M |

### 1.9 Comprobantes

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-080 | Emitir boletas, facturas (con forma de pago y cuotas) y notas electrónicas, y entregarlas impresas o digitales (PC: forma de pago) | I |
| RF-081 | Enviar los comprobantes el mismo día si hay conexión, y mostrar pendientes, rechazados y días que quedan de plazo | I |
| RF-082 | Exigir nombre y documento cuando la boleta supera S/ 700, o S/ 350 en la zona de reintegro tributario de la Selva | I |
| RF-083 | Acumular las ventas de hasta S/ 5 sin boleta y emitir al cierre la boleta diaria, salvo que el cliente pida la suya | I |
| RF-084 | Emitir cada nota de crédito contra un solo comprobante y corregir a la vez existencias y turno de caja | I |
| RF-085 | Permitir la baja de comprobante solo si no se entregó y está en plazo; en los demás casos, guiar a la nota de crédito | I |
| RF-086 | Separar en un comprobante lo gravado y lo inafecto, con la tasa vigente a la fecha (PC: composición de la tasa) | I |
| RF-087 | Cobrar la bolsa de plástico como línea aparte, con su impuesto de S/ 0.50 (PC: bolsas excluidas) | I |
| RF-088 | Permitir que el cliente consulte y descargue sus comprobantes en internet al menos 1 año | I |

### 1.10 Precios

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-090 | Mostrar costo, precio y margen por presentación, y pedir autorización para vender bajo el costo | I |
| RF-091 | Avisar cuando una compra cambia el costo, mostrar el efecto en el margen y emitir etiquetas si se aprueba otro precio | M |
| RF-092 | Generar la lista comparativa de precios por DCI, de menor a mayor, para exhibirla | I |
| RF-093 | Generar el archivo de precios para DIGEMID de los productos con existencias: código, precio de caja y unitario, con IGV y hasta dos decimales (PC: plantilla) | I |
| RF-094 | Revisar ese archivo, señalar productos sin código, sin precio o con más de dos decimales, y sugerir el código que falta | I |
| RF-095 | Recordar el envío mensual, señalar precios y productos nuevos desde el último envío y guardar la constancia | I |

### 1.11 Calidad, farmacovigilancia y alertas

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-101 | Registrar temperatura, y humedad si corresponde, por zona y equipo de medición, con hora y responsable, y avisar si falta una lectura | I |
| RF-102 | Avisar una lectura fuera de rango y abrir una incidencia con productos afectados, acción y decisión del QF | I |
| RF-103 | Llevar el libro de ocurrencias con asientos numerados: ausencias del DT, reemplazos, cambios de QF, SRA y observaciones | I |
| RF-107 | Reunir en un paquete, por rango de fechas, los registros que pide el inspector y ya están en el sistema | M |
| RF-108 | Registrar cada SRA con número correlativo, fecha en que se conoció, fecha de envío y campos del formato oficial | I |
| RF-109 | Contar 7 días calendario para SRA graves y 30 para leves y moderadas, y guardar la constancia de envío del DT | I |
| RF-110 | Registrar las alertas de DIGEMID, buscar los lotes en existencias y ventas, inmovilizarlos y dejar constancia de lectura del personal (carga manual) | M |

### 1.12 Datos personales, reportes y exportación

| ID | El sistema debe... | Pr. |
|---|---|---|
| RF-111 | Vender sin pedir datos del cliente, salvo receta, factura o boleta que supera el umbral de RF-082 | I |
| RF-112 | Registrar un incidente con datos personales y contar 48 horas para avisar a la autoridad y a los afectados | M |
| RF-129 | Mostrar al propietario en su celular ventas del día, cierres, diferencias, anulaciones y productos por agotarse | M |
| RF-132 | Exportar a Excel ventas, compras, notas, inventario y bajas de mercadería del periodo | I |
| RF-133 | Conservar comprobantes y respuestas de SUNAT al menos 5 años (PC) | I |
| RF-135 | Entregar a la empresa todos sus datos en archivos legibles cuando los pida o deje el servicio | M |

## 2. Requerimientos de plataforma (PL)

La fuente los pone casi todos en la primera etapa. Esta división para el piloto se aprobó con el backlog (puerta 3, 2026-12-22).

| ID | En el piloto, el sistema debe... |
|---|---|
| PL-01 | Dar de alta una empresa con RUC, local, primer usuario y datos iniciales, sin tocar la base de datos a mano. Lo hace el operador; el alta por el propio cliente queda para después |
| PL-02 | Impedir que una empresa vea o modifique datos de otra, y probarlo en cada publicación |
| PL-07 | Actualizar los puestos de caja fuera del horario de atención, con opción de volver a la versión anterior |
| PL-08 | Publicar un cambio normativo para todas las empresas desde un solo lugar, con fecha de vigencia |
| PL-09 | Permitir soporte solo con autorización del cliente, plazo límite y registro |
| PL-10 | Mostrar al operador, por empresa, última sincronización, envíos pendientes y versión instalada |
| PL-11 | Entregar y eliminar los datos al terminar el contrato, salvo lo que la ley obliga a conservar |

**Quedan para después:** PL-03, PL-04, PL-05 y PL-06 (planes, pagos, falta de pago y validación de suscripción), antes de vender; PL-12 (prueba gratis), segunda etapa.

## 3. RF posteriores al MVP (56)

**Tras el piloto, antes de vender a más boticas (8):** RF-050 (bajas de mercadería: controlados vencidos); RF-067, RF-068, RF-069, RF-070, RF-071, RF-072, RF-073 (controlados).

**Segunda etapa (37) y tercera etapa (11):**

| Módulo | Segunda | Tercera |
|---|---|---|
| Configuración y catálogo | RF-006, RF-024 | - |
| Compras y proveedores | RF-030, RF-031, RF-032, RF-035, RF-036, RF-037 | RF-033 |
| Inventario y bajas | RF-047, RF-051 | - |
| Punto de venta y receta | RF-058 | RF-065, RF-066 |
| Controlados (entrega de cargo del DT) | RF-074 | - |
| Caja, comprobantes y precios | RF-079, RF-089, RF-096 | RF-097 |
| Genéricos esenciales (ver P-17) | RF-098, RF-099, RF-100 | - |
| Calidad | RF-104, RF-105, RF-106 | - |
| Clientes y datos personales | RF-113, RF-114, RF-115 | RF-116, RF-117 |
| Pedidos y delivery | RF-118, RF-119, RF-120, RF-121, RF-122 | RF-123 |
| Reclamos | RF-124, RF-125 | - |
| Varios locales | RF-126, RF-127, RF-128 | - |
| Reportes y contabilidad | RF-130, RF-131, RF-134 | - |
| Servicios | - | RF-136, RF-137, RF-138, RF-139 |

## 4. Historias de usuario

| ID | Historia | Cubre |
|---|---|---|
| HU-01 | Como propietario, quiero configurar mi botica y su régimen, para que el sistema solo me pida y permita lo que me corresponde | RF-001, RF-002, RF-003, RF-005 |
| HU-02 | Como propietario, quiero importar mis productos, precios y existencias desde Excel, para empezar sin digitar todo | RF-004, RF-014, RF-015, RF-017, RF-022 |
| HU-03 | Como propietario, quiero dar a cada trabajador su usuario y permisos y saber quién vio datos personales, para responder ante un error o una filtración | RF-007, RF-008, RF-011, RF-013, RF-112 |
| HU-04 | Como QF, quiero registrar mi turno, ausencias y reemplazos, para que conste quién es responsable en cada momento | RF-009, RF-010, RF-103 |
| HU-05 | Como técnico, quiero encontrar un producto y venderlo por caja, blíster o unidad con su rótulo, para atender rápido y sin errores | RF-018, RF-020, RF-039, RF-052, RF-053, RF-054, RF-111 |
| HU-06 | Como cajero, quiero cobrar con uno o varios medios y entregar el comprobante correcto, para que el dinero y los impuestos cuadren | RF-076, RF-077, RF-080, RF-082, RF-083, RF-086, RF-087 |
| HU-07 | Como cajero, quiero seguir vendiendo sin internet, para no perder ventas ni comprobantes | RF-055, RF-081 |
| HU-08 | Como cajero, quiero abrir, registrar retiros y cerrar mi turno de caja, para demostrar que no falta dinero | RF-075, RF-078 |
| HU-09 | Como cajero con permiso, quiero corregir una venta o recibir una devolución, para arreglar el error sin borrar nada | RF-012, RF-057, RF-084, RF-085 |
| HU-10 | Como técnico, quiero registrar una receta y dejar la venta en espera, para que el QF la apruebe mientras atiendo a otros | RF-056, RF-059, RF-060, RF-061, RF-063, RF-064 |
| HU-11 | Como QF, quiero ver los genéricos en DCI equivalentes con su precio, para informar al cliente como pide la norma | RF-019, RF-062 |
| HU-12 | Como propietario, quiero que el sistema rechace controlados, muestras médicas y rubros prohibidos, para no cometer una infracción durante el piloto | RF-016, RF-023 |
| HU-13 | Como almacén, quiero recibir una compra comparándola con su documento, para que todo entre con lote, vencimiento y costo real | RF-021, RF-025, RF-026, RF-027, RF-029, RF-034 |
| HU-14 | Como QF, quiero inmovilizar un lote sospechoso o con alerta y saber a quién se vendió, para actuar dentro del plazo | RF-028, RF-042, RF-043, RF-110 |
| HU-15 | Como almacén, quiero ver lo que está por vencer y dar de baja lo vencido con su acta, para perder menos y no venderlo nunca | RF-040, RF-041, RF-048, RF-049 |
| HU-16 | Como almacén, quiero contar existencias con el celular sin cerrar la botica, para corregir diferencias con sustento | RF-038, RF-044, RF-045 |
| HU-17 | Como propietario, quiero ver costo y margen y aprobar precios nuevos, para no vender perdiendo y exhibir el precio que cobro | RF-090, RF-091, RF-092 |
| HU-18 | Como propietario, quiero un archivo de precios revisado y un recordatorio mensual, para informar a DIGEMID a tiempo | RF-093, RF-094, RF-095 |
| HU-19 | Como QF, quiero registrar temperatura, incidencias y SRA con sus plazos y reunirlos en un paquete, para pasar una inspección sin buscar papeles | RF-101, RF-102, RF-107, RF-108, RF-109 |
| HU-20 | Como propietario, quiero ver en mi celular ventas, cierres, anulaciones y productos por agotarse, para controlar sin estar en el local | RF-046, RF-129 |
| HU-21 | Como contador o propietario, quiero exportar el mes, conservar los comprobantes y que el cliente consulte los suyos, para declarar y cumplir | RF-088, RF-132, RF-133, RF-135 |
| HU-22 | Como operador de plataforma, quiero dar de alta, actualizar, vigilar y dar soporte desde un solo lugar, para mantener el servicio yo solo | PL-01, PL-07, PL-08, PL-09, PL-10, PL-11 |

## 5. Requerimientos no funcionales

**Origen de la meta** — *Decidida*: la fijó el usuario. *Norma*: viene de una regla citada en `reports/`. *Propuesta*: número nuestro, por validar con quien se indica.

| ID | Meta medible | Origen | Relación |
|---|---|---|---|
| RNF-01 Sin internet | Vender, cobrar, imprimir, recibir compras y contar durante 48 h sin conexión, con 0 operaciones perdidas al reconectar. Aviso a las 24 h y urgente a las 48 h; la venta no se bloquea | Propuesta: dueño (P-18) | RF-055, RF-081 |
| RNF-02 Rapidez | Venta de un producto sin receta en 15 s o menos, de la búsqueda al comprobante, en 9 de cada 10 intentos. La búsqueda muestra resultados en 0.5 s o menos con 10,000 productos | Propuesta: dueño | RF-018, RF-052 |
| RNF-03 Aislamiento | 0 filas de otra empresa leídas o escritas en una prueba que cubre todas las tablas y accesos; si falla, no se publica | Propuesta | PL-02 |
| RNF-04 Respaldo | Servidor: pérdida máxima de 15 min y restauración en 4 h o menos; ensayo de restauración mensual con resultado registrado. Puesto de caja perdido: se recupera todo lo sincronizado; lo no enviado se pierde y el sistema muestra cuánto falta enviar | Propuesta: dueño (C-02) | PL-10 |
| RNF-05 Bitácora | Accesos y cambios sobre datos personales consultables durante 2 años o más; ningún rol puede editarlos | Norma | RF-012, RF-013 |
| RNF-06 Conservación | Comprobantes y respuestas: 5 años (PC). Receta común: 1 año (PC). Libros, kardex, temperatura y actas: sin borrado automático | Norma y propuesta: contador, QF | RF-064, RF-133 |
| RNF-07 Presupuesto | Servidores, pruebas, archivos y respaldos suman US$ 50 al mes o menos durante el piloto. **Tensión con la arquitectura previa: resolver en 0.3** | Decidida | D-06 |
| RNF-08 Facilidad | Un técnico nuevo completa 5 ventas seguidas sin ayuda tras 1 h de práctica | Propuesta: dueño | RF-052 |
| RNF-09 Mensajes | Todo bloqueo dice en una frase qué falta, quién lo resuelve y qué norma lo pide | Propuesta | RF-010, RF-016, RF-060 |
| RNF-10 Idioma y formato | Interfaz y documentos en español del Perú; montos en S/ con dos decimales; fechas dd/mm/aaaa; hora de Lima | Propuesta | - |
| RNF-11 Equipos mínimos | Puesto de caja: Windows 10 u 11 de 64 bits, 4 GB de RAM, impresora térmica de 80 mm. Celular: Android 10 o superior con cámara. Panel: versión vigente de Chrome o Edge | Propuesta: dueño (P-18) | - |
| RNF-12 Exactitud | Montos en decimal exacto, nunca en coma flotante; existencias en enteros de unidad mínima. Una revisión nocturna compara saldo y suma de movimientos: 0 diferencias sin aviso | Propuesta | RF-038 |
| RNF-13 Sincronización | Reenviar o desordenar operaciones no cambia saldos ni comprobantes. El desfase de reloj de cada equipo se descuenta; un cambio de hora sin conexión marca las operaciones | Propuesta | RF-044, RF-055 |
| RNF-14 Acceso | Segundo factor para propietario y operador; PIN personal en el puesto de caja; la aprobación del QF nunca hereda la sesión de otro; solo HTTPS expuesto; recetas escaneadas cifradas | Propuesta | RF-007, RF-061 |
| RNF-15 Continuidad | Con el servidor caído, el puesto de caja vende igual que sin internet. El operador recibe un aviso externo en 5 min o menos | Propuesta | PL-10 |
| RNF-16 Capacidad | Una empresa con 3 puestos de caja y 150 ventas al día, con 10 veces ese ritmo en hora punta, sin superar RNF-02 | Propuesta: dueño | - |

## 6. Casos de oro

Todos están en estado **propuesto, por validar**. Los que tienen QF como validador están además sin responsable (P-02).

**Supuestos comunes:** precios con IGV incluido (S-01); redondeo en efectivo hacia abajo a S/ 0.10 (S-02); tasa total de 18% (S-03); base = importe gravado / 1.18, redondeada a dos decimales (medio hacia arriba); IGV = importe gravado menos base. Ningún producto es controlado. "Variante" es un caso con su propio resultado; donde hay **dos lecturas**, no se programa hasta que el responsable elija. Excepción (D-16): en las reglas sanitarias se programa la más estricta mientras no haya QF.

### CO-01 · Redondeo en efectivo y con billetera

**Datos.** Una unidad de un producto gravado, sin receta, a S/ 12.69.

| Variante | Pago | Importe total | Cobrado | Redondeo | Vuelto |
|---|---|---|---|---|---|
| A | Efectivo, entrega S/ 20.00 | 12.69 | 12.60 | 0.09 | 7.40 |
| B | Yape, operación 00123456 | 12.69 | 12.69 | 0.00 | 0.00 |
| C (precio S/ 2.69) | Efectivo, entrega S/ 5.00 | 2.69 | 2.60 | 0.09 | 2.40 |

En A y B: base 10.75, IGV 1.94. El turno de caja espera +12.60 en efectivo (A) o +12.69 en Yape (B); el redondeo de 0.09 queda registrado y no aparece como faltante.
**RF:** RF-075, RF-076, RF-077. **Fuente:** Ley 29571, art. 44 (el ejemplo 2.69 a 2.60 es de Indecopi). **Abierto:** cómo muestra el comprobante el redondeo (P-05). **Valida:** contador y dueño.

### CO-02 · Pago mixto

**Datos.** Venta gravada de S/ 27.89.

| Variante | Digital | Tramo en efectivo | Efectivo cobrado | Redondeo | Total cobrado |
|---|---|---|---|---|---|
| A | Yape 20.00 | 7.89 (entrega 10.00) | 7.80, vuelto 2.20 | 0.09 | 27.80 |
| B | Yape 17.89 | 10.00 (entrega 10.00) | 10.00, vuelto 0.00 | 0.00 | 27.89 |

En ambas: base 23.64, IGV 4.25.
**RF:** RF-075, RF-076, RF-077. **Fuente:** RF-077 (redondeo solo en la parte en efectivo), interpretación de la Ley 29571, art. 44. **Abierto:** confirmar esa interpretación (P-05). **Valida:** contador.

### CO-03 · Boleta con producto gravado e inafecto

**Datos.** Pago con tarjeta. El producto I es inafecto, con sustento vigente.

| Variante | Líneas | Gravado (base) | IGV | Inafecto | Total |
|---|---|---|---|---|---|
| A | G: 3 x 4.30 = 12.90; I: 1 x 45.00 | 10.93 | 1.97 | 45.00 | 57.90 |
| B, lectura "por línea" | G1: 1.00; G2: 1.00; I: 45.00 | 1.70 | 0.30 | 45.00 | 47.00 |
| B, lectura "por total" | Las mismas | 1.69 | 0.31 | 45.00 | 47.00 |

A vale con las dos lecturas. B muestra que difieren en S/ 0.01.
**RF:** RF-022, RF-080, RF-086. **Fuente:** Ley del IGV, art. 2, inc. p. **Abierto:** por línea o por total (P-04); no aplica igual si la botica es Nuevo RUS (P-03). **Valida:** contador.

### CO-04 · Venta fraccionada y saldo resultante

**Datos.** 1 presentación caja = 10 blísteres = 100 tabletas. Precios: caja 18.00, blíster 2.50, unidad 0.30. Una partida con 300 tabletas. En una sola venta: 1 caja, 2 blísteres y 7 unidades.
**Resultado.** Importe total 18.00 + 5.00 + 2.10 = **S/ 25.10**. Salidas de 100, 20 y 7: **127 tabletas**. Saldo: **173 tabletas**, equivalentes a 1 caja, 7 blísteres y 3 unidades. Se genera rótulo para las 7 unidades, con lote y vencimiento.
**RF:** RF-020, RF-038, RF-053, RF-054. **Fuente:** REF, art. 48. **Abierto:** si los 2 blísteres enteros también llevan rótulo (P-13). **Valida:** dueño (cantidades y precios); QF pendiente (rótulo).

### CO-05 · Salida por vencimiento con dos partidas

**Datos.** Partida B, lote LB, vence 31/08/2027, 40 unidades a costo 0.12, recibida el 05/01/2027. Partida A, lote LA, vence 31/03/2027, 15 unidades a costo 0.10, recibida el 20/01/2027. Ventas del 01/02/2027.

| Paso | Sale de A | Sale de B | Saldo A | Saldo B | Costo |
|---|---|---|---|---|---|
| Venta 1: 10 unidades | 10 | 0 | 5 | 40 | 1.00 |
| Venta 2: 12 unidades | 5 | 7 | 0 | 33 | 1.34 |

A sale primero aunque llegó después. La venta 2 genera dos rótulos: LA (5) y LB (7).
**Variante C.** Antes de la venta 1, el técnico elige B: el sistema pide un motivo; sin motivo no continúa.
**Variante D, dos lecturas.** Un envase dice solo "vence 12/2026". El 31/12/2026: lectura 1, se vende; lectura 2, ya está bloqueado desde el 01/12/2026. El 01/01/2027 está bloqueado en ambas.
**RF:** RF-039, RF-041, RF-043, RF-053, RF-054. **Fuente:** Manual BPOF 7.5.1.20; REF, arts. 46 y 48. **Abierto:** P-09. **Valida:** dueño (cantidades); QF pendiente (vencimiento y rótulos).

### CO-06 · Umbral de S/ 700 en la boleta

**Datos.** Botica fuera de la zona de reintegro tributario. Pago con tarjeta. Cliente sin identificar.

| Variante | Líneas | Importe total | Resultado |
|---|---|---|---|
| A | 14 x 50.00 | 700.00 | Se emite sin nombre ni documento |
| B | 13 x 50.00 + 1 x 50.01 | 700.01 | Bloqueo hasta registrar nombre y documento |
| C, dos lecturas | Igual que B, en efectivo (cobrado 700.00) | 700.01 | Por importe total: bloqueo. Por importe cobrado: se emite |

En la zona de reintegro, el mismo comportamiento con 350.00 y 350.01.
**RF:** RF-082, RF-111. **Fuente:** Reglamento de Comprobantes, art. 8, num. 3.10. **Abierto:** P-07. **Valida:** contador.

### CO-07 · Boleta diaria de ventas de hasta S/ 5

**Datos.** Un local, dos puestos de caja, un día, todo gravado y en efectivo.

| Venta | Puesto | Importe | ¿Pidió boleta? | Resultado |
|---|---|---|---|---|
| V1 | 1 | 5.00 | No | A la boleta diaria |
| V2 | 1 | 3.20 | No | A la boleta diaria |
| V3 | 1 | 5.10 | No | Boleta individual (supera S/ 5) |
| V4 | 2 | 4.80 | No | A la boleta diaria |
| V5 | 2 | 2.50 | Sí | Boleta individual |
| V6 | 2 | 1.00 | No | A la boleta diaria |

**Resultado.** Acumulado **S/ 14.00** (4 ventas), boletas individuales S/ 7.60, total del día **S/ 21.60**. Las existencias bajan con cada venta, no al cierre.
**Dos lecturas de la emisión (P-06).** Una por local: 1 boleta diaria de 14.00. Una por puesto: 8.20 (puesto 1) y 5.80 (puesto 2).
**Dos lecturas del IGV (P-04), con una boleta por local.** Sobre el total: base 11.86, IGV 2.14. Sumando venta por venta: base 11.87, IGV 2.13.
**RF:** RF-080, RF-083. **Fuente:** Reglamento de Comprobantes, art. 15. **Abierto:** P-04, P-06, P-07 (una venta de 5.04 en efectivo cobra 5.00: ¿lleva boleta individual?). **Valida:** contador.

### CO-08 · Dos puestos sin internet y envíos duplicados

**Datos.** Una partida, precio 2.00. Ambos puestos se desconectan con el mismo saldo inicial. Puesto 1 (serie B001): V1 = 3 unidades (B001-101), V2 = 8 (B001-102). Puesto 2 (serie B002): V3 = 5 (B002-57), V4 = 6 (B002-58). Al reconectar llegan 7 envíos en este orden: V1, V2, V1, V2, V4, V3, V3.

| Variante | Saldo inicial | Ventas registradas | Duplicados sin efecto | Vendido | Saldo final |
|---|---|---|---|---|---|
| A | 30 | 4 | 3 | 22 unidades, S/ 44.00 | 8 |
| B | 20 | 4 | 3 | 22 unidades, S/ 44.00 | -2 |

En B, V3 queda "aceptada con observación" por saldo negativo y se avisa una sola vez al propietario; ninguna venta se rechaza. En ambas hay exactamente 4 comprobantes, cada uno enviado a SUNAT una vez y sin cambiar de número.
**RF:** RF-038, RF-055, RF-080, RF-081. **Fuente:** reglas de sincronización del modelo de datos (criterio propio, simulado). **Abierto:** si el PSE acepta numerar sin internet (P-08). **Valida:** dueño (que -2 con aviso sea aceptable); PSE.

### CO-09 · Conteo con ventas antes y después

**Datos.** Una partida, saldo en el servidor: 50. Horas ya corregidas por el desfase de cada equipo.

| Hora real | Hecho | Llega al servidor |
|---|---|---|
| 10:05 | El puesto 2, sin internet, vende 4 | 10:40 |
| 10:20 | Almacén cuenta 43 | 10:20 |
| 10:30 | El puesto 1 vende 5 | 10:30 |

**Resultado.** Saldo esperado al contar: 50 - 4 = 46. Diferencia: 43 - 46 = **-3** (faltante). Saldo final, con el ajuste autorizado: 43 - 5 = **38**. La venta de las 10:05 no vuelve a restar. Antes de las 10:40 la diferencia provisional es -7: no se puede cerrar el acta mientras falte sincronizar un puesto. Si el ajuste no se autoriza, el saldo es 50 - 4 - 5 = 41.
**Variante B.** El reloj del puesto 2 está adelantado 20 min y registra 10:25: al descontar el desfase vuelve a 10:05 y el resultado es el mismo, 38 y -3.
**RF:** RF-038, RF-044, RF-045, RF-055. **Fuente:** regla de conteo del modelo de datos (criterio propio, simulado); Manual BPOF 7.5.1.18. **Abierto:** momento en que el saldo cambia (C-06). **Valida:** dueño.

### CO-10 · Receta que registra un técnico y solo un QF aprueba

**Datos.** 10/02/2027. Receta común de amoxicilina 500 mg, una cápsula cada 8 horas por 7 días: 21 cápsulas. Vigencia escrita por el prescriptor: hasta el 12/02/2027. Precio 0.60, saldo 100. Técnico T, propietario P (no es QF) y QF F con turno abierto.

| Paso | Acción | Resultado esperado |
|---|---|---|
| 1 | T registra la receta y pide 21 cápsulas | Venta en espera; saldo 100; sin comprobante |
| 2 | T intenta aprobar | Bloqueo; queda registrado el intento |
| 3 | P intenta aprobar | Bloqueo; queda registrado el intento |
| 4 | F ingresa su propio PIN en la sesión de T, ve primero los genéricos en DCI equivalentes, marca que informó al cliente y aprueba | Guarda nombre de F, fecha y hora; F no hereda la sesión de T |
| 5 | Se cobra | Importe total S/ 12.60 (base 10.68, IGV 1.92); saldo 79; receta archivada y ligada a la venta |

**Variante B.** Sin turno de QF abierto: la venta no se cierra, sigue en espera y se avisa al propietario.
**Variante C.** El 13/02/2027 la receta está vencida: bloqueo aunque F quiera aprobar.
**Variante D, dos lecturas.** El 12/02/2027: se vende si el último día cuenta; se bloquea si no cuenta.
**RF:** RF-009, RF-010, RF-056, RF-059, RF-060, RF-061, RF-062, RF-064. **Fuente:** REF, arts. 43, 45, 49, 56 y 58. **Abierto:** P-02, P-11, P-12. **Valida:** **QF pendiente**; contador, solo los montos.

**Sin caso de oro todavía:** nota de crédito, baja de comprobante, bolsa de plástico y bonificaciones en compras. Conviene pedir ejemplos reales al contador y al dueño antes de escribir esas specs.
