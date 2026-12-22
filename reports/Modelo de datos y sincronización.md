# Modelo de datos y sincronización

*Plan técnico, sin código. Corte: 22 de diciembre de 2026. Los códigos RF y PL remiten a los documentos "Requerimientos de software para boticas Perú" y "Arquitectura y tecnologías del SaaS para boticas".*

## 1. Las siete decisiones que ordenan todo

| N.º | Decisión | Qué evita |
|---|---|---|
| 1 | Hay dos clases de datos: **maestros** (producto, precio, usuario), que se editan en el servidor, y **hechos** (venta, movimiento, asiento), que solo se agregan | Que alguien borre o pise un registro (RF-012) |
| 2 | El stock no se guarda como número editable: es la **suma de movimientos** | Que dos cajas se pisen el saldo |
| 3 | El stock se lleva por **partida**: un lote recibido en una compra concreta | No saber de qué proveedor vino un lote vencido (RF-043, RF-048) |
| 4 | Todo se cuenta en la **unidad mínima** (tableta, frasco). Caja y blíster son formas de vender | Descuadres por fracciones (RF-020, RF-053) |
| 5 | Cada venta **copia** nombre, precio, impuesto y regla aplicada en ese momento | Que un cambio de hoy altere una venta de ayer (RF-003) |
| 6 | Los datos de personas viven **aparte** de las ventas | No poder eliminar los datos de un cliente sin romper el kardex (RF-115) |
| 7 | Cada operación nace en su equipo con un **código único** y una **serie propia** por caja | Duplicados y números de boleta repetidos |

**Por qué partida y no solo lote.** El mismo lote puede llegar en dos compras, de dos proveedores y a dos costos. Si se juntan, el acta de baja no puede decir proveedor y factura, como exige el [REF, art. 46](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa). El usuario ve el lote agrupado; el sistema conserva el detalle. De paso, el costo de cada venta sale exacto.

## 2. Jerarquía

```
Plataforma (tú)
 ├── Catálogo nacional de productos       compartido, solo lectura para las boticas
 ├── Reglas normativas y feriados         compartidos, con fecha de vigencia
 └── Empresa (un RUC)
      ├── Usuarios, productos y precios, proveedores
      └── Local (autorización sanitaria, director técnico, libros)
           ├── Partidas, movimientos, temperatura, ocurrencias
           └── Equipo (caja o celular)
                └── Serie, turnos de caja, ventas
```

Toda tabla de una botica lleva su empresa, y las de operación también su local. Lo único compartido es lo que tú publicas. Los libros y el director técnico van **por local**, no por empresa, porque la norma exige uno por establecimiento.

## 3. Entidades de la primera versión

Son **60 entidades** y cubren los 91 requerimientos de la primera etapa. "H" es un hecho que solo se agrega; "M" es un maestro editable con historial.

### Plataforma

| Entidad | Clase | Qué guarda | RF |
|---|---|---|---|
| Empresa | M | RUC, razón social, régimen tributario, módulos encendidos | RF-001, RF-002, RF-005 |
| Local | M | Dirección, horarios, autorización sanitaria, certificado, representante | RF-001 |
| Equipo | M | Caja o celular autorizado, versión, última conexión, desfase del reloj | PL-07, PL-10 |
| Suscripción y pagos | M | Plan, límites, vencimiento, pagos | PL-03 a PL-06 |
| Acceso de soporte | H | Quién de tu equipo entró, con qué autorización y hasta cuándo | PL-09 |
| Regla normativa | M | Valor (días, montos, tasa, UIT), norma y vigencia desde y hasta | RF-003, PL-08 |
| Feriado | M | Fechas no hábiles, para los plazos en días hábiles, como rectificar precios | RF-095 |
| Producto nacional | M | Datos de DIGEMID: DCI, concentración, forma, laboratorio, registro sanitario, código | RF-014, RF-017 |
| Clasificación regulatoria | M | Condición de venta, lista de controlado, cadena de frío, con vigencia | RF-015, RF-016, RF-021 |
| Grupo equivalente | M | Productos con igual DCI, concentración y forma | RF-019 |

### Identidad

| Entidad | Clase | Qué guarda | RF |
|---|---|---|---|
| Usuario | M | Nombre, estado, credenciales | RF-007 |
| Rol asignado | M | Rol y permisos por local, tope de descuento | RF-008 |
| Documento profesional | M | Título o certificado, colegiatura | RF-011 |
| Turno profesional | H | Ingreso, salida, ausencia y reemplazo del QF | RF-009, RF-010 |
| Auditoría | H | Dato original, dato nuevo, usuario, equipo, hora y motivo | RF-012 |
| Acceso a datos personales | H | Quién vio, cambió o exportó datos de una persona | RF-013 |

### Catálogo de la botica

| Entidad | Clase | Qué guarda | RF |
|---|---|---|---|
| Producto | M | Vínculo con el producto nacional, mínimo, máximo, ubicación | RF-014, RF-046 |
| Presentación | M | Caja, blíster o unidad, y cuántas unidades mínimas contiene | RF-020 |
| Código de barras | M | Uno o varios por presentación | RF-018 |
| Precio | M | Precio por presentación con vigencia y quién lo aprobó | RF-090, RF-091 |
| Tratamiento tributario | M | Si paga IGV, documento de sustento y vigencia | RF-022, RF-086 |
| Rubro prohibido | M | Categorías que no se pueden registrar | RF-023 |

### Compras e inventario

| Entidad | Clase | Qué guarda | RF |
|---|---|---|---|
| Proveedor | M | RUC, autorización sanitaria | RF-034 |
| Compra y sus líneas | H | Documento del proveedor, cantidades, bonificación, costo real | RF-029 |
| Recepción y sus líneas | H | Lote, vencimiento, registro sanitario, condiciones, resultado | RF-025, RF-026 |
| No conformidad | H | Problema hallado y decisión | RF-027 |
| **Partida** | H | Producto, lote, vencimiento, recepción de origen, costo unitario | RF-038, RF-043 |
| **Movimiento** | H | Partida, cantidad con signo, motivo, documento, usuario, hora | RF-038, RF-045 |
| Inmovilización y liberación | H | Partida, motivo, quién la bloqueó y qué QF la liberó | RF-041, RF-042 |
| Conteo y sus líneas | H | Lo contado y el instante exacto en que se contó | RF-044 |
| Acta de baja y sus líneas | H | Los datos que pide el art. 46 y el destino: destrucción o entrega a la autoridad | RF-048 a RF-050 |

### Venta y caja

| Entidad | Clase | Qué guarda | RF |
|---|---|---|---|
| Venta y sus líneas | H | Copia de producto, presentación, precio, impuesto y costo | RF-052, RF-053 |
| Salida por partida | H | De qué partidas salió cada línea y el rótulo impreso | RF-039, RF-054 |
| Devolución | H | Causa, estado del producto y decisión del QF | RF-057 |
| Turno de caja | H | Apertura, cierre, contado y esperado por medio de pago | RF-075 |
| Pago | H | Medio, monto, número de operación, redondeo | RF-076, RF-077 |
| Movimiento de caja | H | Retiros y gastos menores | RF-078 |

### Receta y controlados

| Entidad | Clase | Qué guarda | RF |
|---|---|---|---|
| Persona | M | Paciente o cliente: datos de identidad. **Separada y cifrada** | RF-111 |
| Prescriptor | M | Nombre, colegiatura, profesión | RF-059 |
| Receta y sus líneas | H | Tipo, fecha, vigencia, dosis, indicación de no sustituir | RF-059, RF-060, RF-068, RF-069 |
| Imagen de receta | H | Archivo cifrado y fecha hasta la que debe guardarse | RF-064 |
| Validación del QF | H | QF, producto, hora, equipo y alternativas mostradas con su precio | RF-061, RF-062 |
| Entrega de receta | H | Cantidad entregada, saldo, texto para el dorso | RF-063 |
| Libro oficial | M | Tipo de libro, local y fecha de apertura | RF-070, RF-103 |
| Asiento del libro | H | Número, receta, partida, entrada o salida, saldo, folio | RF-067, RF-070 |
| Conciliación de controlados | H | Conteo físico frente al saldo del libro | RF-071 |
| Balance trimestral y sus líneas | H | Periodo, listas, saldos, recetas adjuntas, constancia | RF-072 |

### Comprobantes

| Entidad | Clase | Qué guarda | RF |
|---|---|---|---|
| Serie | M | Tipo de comprobante, equipo dueño, último número confirmado | RF-080 |
| Comprobante y sus líneas | H | Boleta, factura o nota, con el comprobante que corrige | RF-080, RF-082, RF-084, RF-086, RF-087 |
| Envío y respuesta | H | Cada intento, respuesta de SUNAT, archivos, fecha límite | RF-081, RF-085, RF-133 |
| Boleta diaria consolidada | H | Ventas de hasta S/ 5 sin boleta que quedaron incluidas | RF-083 |
| Acceso del cliente | M | Enlace seguro para descargar su comprobante | RF-088 |

### Cumplimiento

| Entidad | Clase | Qué guarda | RF |
|---|---|---|---|
| Reporte de precios y sus líneas | H | Lo enviado a DIGEMID, errores y constancia | RF-092 a RF-095 |
| Equipo de medición | M | Termohigrómetro o refrigeradora, rango, calibración | RF-101 |
| Lectura ambiental | H | Temperatura, humedad, hora, responsable | RF-101 |
| Ocurrencia | H | Asiento del libro de ocurrencias | RF-103 |
| Reacción adversa | H | Número, gravedad, fechas, constancia | RF-108, RF-109 |
| Alerta sanitaria | M | Producto y lotes afectados, publicada por ti para todos | RF-110 |
| Lectura de alerta | H | Quién la leyó y qué partidas se inmovilizaron | RF-110 |
| **Expediente** | H | Cualquier caso con reloj: producto sospechoso, receta falsa, robo, temperatura, incidente de datos | RF-028, RF-073, RF-102, RF-112 |

**El expediente es una sola pieza reutilizable**: tipo, fecha en que se conoció, plazo según la regla vigente, responsable, documentos y cierre. Un plazo nuevo se agrega como regla, sin rehacer nada.

**No son entidades** porque se calculan a partir de las demás: existencias y vencimientos por avisar (RF-040), paquete de inspección (RF-107), panel del dueño (RF-129), exportaciones (RF-132, RF-135) e importación inicial (RF-004). La venta en espera (RF-056) y la venta sin conexión (RF-055) son estados, no entidades.

## 4. Estados

| Qué | Recorrido | Regla |
|---|---|---|
| **Partida** | Disponible → Inmovilizada → Disponible o De baja | El vencimiento no necesita que nadie lo marque: pasada la fecha, no se puede vender |
| **Venta** | En preparación → Esperando al QF → Cobrada → Corregida | Una venta cobrada nunca se edita. Se corrige con nota de crédito o devolución |
| **Receta** | Registrada → Validada → Entregada en parte → Completa, o Rechazada | Vence según el prescriptor, o a los 3 días si es especial |
| **Comprobante** | Emitido → En cola → Aceptado, Observado o Rechazado | Cada uno muestra los días que le quedan |
| **Conteo** | Provisional → Definitivo | Es definitivo cuando todas las cajas enviaron lo anterior a la hora del conteo |
| **Expediente** | Abierto → Informado → Cerrado | No se cierra sin constancia |

## 5. Sincronización

### El recorrido

1. La caja guarda la operación **completa** en su base local: venta, pagos, salidas por partida, receta y comprobante. O se guarda todo, o nada.
2. La pone en una cola de salida y sigue atendiendo.
3. Cuando hay conexión, la envía. El servidor revisa el código único, aplica las reglas otra vez y responde.
4. La caja descarga lo que cambió desde su último número de cambio.

### Qué responde el servidor

| Respuesta | Cuándo | Efecto |
|---|---|---|
| **Aceptada** | Todo cuadra | Ninguno |
| **Aceptada con observación** | La venta ya ocurrió, pero algo no coincide: saldo negativo, precio antiguo, QF desactivado | Queda registrada y se avisa al dueño o al QF |
| **Rechazada** | Equipo no autorizado o datos dañados | Se guarda aparte para revisión. Nunca se descarta |

**Principio:** una venta que ya ocurrió no se rechaza. El producto salió y el dinero entró; negarlo solo esconde el problema.

### Quién manda sobre cada dato

| Dato | Manda | Si hay diferencia |
|---|---|---|
| Precios, productos, usuarios, reglas | Servidor | La caja usa lo último que descargó. La venta conserva el precio que cobró |
| Existencias | Nadie: se suman los movimientos | Si queda negativo, se avisa y se cuenta |
| Turno de caja y numeración de comprobantes | La caja dueña | Otra caja no los toca |
| Número de asiento de los libros | Servidor | La caja muestra "por asignar" hasta sincronizar |
| Turno del QF | El primer equipo que lo registra | Se avisa si dos equipos dicen cosas distintas |

### Tres trampas que el diseño evita

**1. El conteo de inventario.** Un trabajador cuenta 40 tabletas en el celular mientras una caja sin internet vende 3. ¿Cuál es el saldo? La solución intuitiva, "ajustar por la diferencia que ve el celular", falla. La regla correcta: *saldo = lo contado en ese instante + los movimientos ocurridos después de ese instante*. Si una caja envía tarde una venta anterior al conteo, no altera el saldo, porque ya estaba reflejada en lo contado. El faltante se calcula recién cuando todas las cajas se pusieron al día.

**2. Los relojes.** Esa regla depende de saber qué pasó primero, y las PC de mostrador suelen tener mal la hora. Cada equipo mide su desfase con el servidor al conectar y lo descuenta. Si alguien cambia la hora sin conexión, el equipo lo detecta y marca las operaciones para revisión.

**3. La descarga de cambios.** Lo habitual es numerar los cambios y pedir "todo lo posterior al 500". Pero si dos cambios se graban a la vez, el 501 puede aparecer después del 502, y la caja nunca lo recibe. Sería, por ejemplo, un lote inmovilizado que una caja sigue vendiendo. Los números se asignan **por empresa y en el orden en que se confirman**, no en el orden en que empiezan.

### Lo que comprobé

| Prueba | Resultado |
|---|---|
| Movimientos con código único, con envíos duplicados, perdidos y desordenados | 0 descuadres en 3,000 casos |
| Lo mismo, sin código único | 3,000 descuadres en 3,000 |
| Conteo que fija el saldo | 416 descuadres en 3,000 |
| Conteo ajustado por la diferencia que ve el celular | 804 descuadres en 3,000 |
| **Conteo con la regla propuesta**, relojes exactos | 0 descuadres en 2,000 |
| La misma regla con relojes hasta 5 minutos errados | 129 descuadres en 2,000 |
| **La misma regla descontando el desfase** | 0 descuadres en 2,000 |
| Un usuario de la aplicación intenta leer o escribir datos de otra botica en PostgreSQL | Bloqueado en ambos casos |
| El dueño de la tabla, sin una opción adicional (*FORCE*) | **Ve los datos de todas**: hay que activarla |
| Descarga de cambios con numeración simple y dos grabaciones simultáneas | **Se perdió un cambio** |

Son simulaciones simplificadas (dos cajas, un celular, dos partidas) y pruebas en PostgreSQL 16. Validan las reglas, no el sistema: la prueba con equipos reales sigue pendiente.

### Qué funciona sin internet

| Sin conexión | Necesita conexión |
|---|---|
| Vender, cobrar, imprimir boleta y rótulo | Cambiar precios, productos o usuarios |
| Validar una receta con el QF presente | Traer productos nuevos del catálogo nacional |
| Vender controlados, solo en la caja designada | Vender controlados en las demás cajas |
| Corregir una venta hecha en esa misma caja | Corregir una venta de otra caja |
| Recibir compras de productos ya registrados | Consultar un RUC o DNI |
| Contar inventario, registrar temperatura y ocurrencias | Balance trimestral y reporte de precios |
| Abrir y cerrar caja | Panel del dueño |

**Límite práctico: 48 horas.** La factura debe enviarse en 3 días calendario ([RS 3-2023](https://www.sunat.gob.pe/legislacion/superin/2023/000003-2023.pdf)). Propongo aviso a las 24 horas y aviso urgente a las 48, sugiriendo compartir internet desde un celular: los envíos pesan muy poco. La venta nunca se bloquea por esto.

**Usuarios sin conexión.** La caja guarda una versión protegida del PIN de su personal. Si despides a alguien, el bloqueo llega cuando la caja se conecte.

### Qué viaja a cada equipo

| Equipo | Recibe | No recibe |
|---|---|---|
| Caja | Productos y precios de la botica, partidas de su local, reglas, usuarios de su local, recetas con saldo pendiente | Historial de recetas, costos si el rol no los ve, datos de otros locales |
| Celular de almacén | Productos y partidas de su local | Ventas, recetas, montos |
| Celular del QF | Partidas, alertas, temperatura, expedientes | Montos de caja |
| Celular del dueño | Resúmenes, consultados en línea | Recetas |

Menos datos en cada equipo significa menos daño si lo roban.

## 6. Casos delicados

| Caso | Solución |
|---|---|
| **Se malogra o roban la PC de caja** | El reemplazo recibe una **serie nueva**. Nunca continúa la anterior, porque puede haber números emitidos que no llegaron a enviarse |
| **Cambia el contenido de la caja** (de 100 a 50 tabletas) | Se crea otra presentación. Un factor ya usado no se modifica |
| **Un cliente pide eliminar sus datos** | Se borra la persona; la venta queda sin nombre. Lo que está en una receta de controlado se conserva hasta cumplir sus 2 años |
| **DIGEMID cambia la condición de venta** | Se publica con fecha de vigencia y todas las cajas la aplican ese día, aun sin internet si ya la descargaron |
| **La botica no coincide con el catálogo nacional** | Puede ser más estricta, nunca más permisiva. Un cambio menos estricto lo revisa tu equipo |
| **Alguien altera un libro directamente en la base** | Cada asiento guarda una huella del anterior. Si se toca uno, la cadena se rompe y se nota |
| **Ventas de hasta S/ 5 con varias cajas** | La norma pide una boleta al final del día por el total ([Reglamento de Comprobantes, art. 15](https://www.sunat.gob.pe/legislacion/comprob/regla/capituloIV.pdf)). Una por local o una por caja: **por confirmar con un contador** |
| **La botica se atrasa en actualizar** | El servidor acepta la versión anterior de la caja por un tiempo definido y avisa antes de cortarla |

## 7. Tamaño

Cálculo propio para 300 boticas con 150 ventas diarias y 2 productos por venta (supuestos por validar):

| Dato | Por día | Por año |
|---|---|---|
| Ventas | 45,000 | 16 millones |
| Líneas de venta | 90,000 | 33 millones |
| Movimientos | 90,000 o más | 33 millones o más |

PostgreSQL maneja ese volumen, con dos cuidados desde el inicio: dividir por mes las tablas que más crecen, y guardar el saldo ya calculado de cada partida para no sumar todo en cada consulta. Cada noche una tarea vuelve a sumar los movimientos y avisa si el saldo guardado no coincide.

## 8. Lo que queda para después

Reservado en el modelo, sin construir todavía: canjes y política de proveedor (RF-036, RF-037), genéricos esenciales (RF-098 a RF-100), documentos de calidad (RF-104 a RF-106), consentimientos e historial de clientes (RF-113 a RF-115), pedidos y entregas (RF-118 a RF-122), reclamos (RF-124, RF-125), traslados entre locales (RF-126 a RF-128) y servicios (RF-136 a RF-139).

La estructura ya los admite: el traslado es un par de movimientos, el canje es un expediente y el consentimiento cuelga de la persona.

## 9. Por confirmar

| Pregunta | A quién | Qué cambia |
|---|---|---|
| ¿Boleta diaria de ventas menores por local o por caja? | Contador | Boleta diaria consolidada |
| ¿El proveedor acepta comprobantes numerados sin internet y enviados después? | Proveedor PSE | Toda la venta sin conexión |
| ¿Qué datos mínimos lleva el libro de psicotrópicos? El detalle hallado es del libro de estupefacientes | DIRIS | Asiento del libro |
| ¿Es aceptable que un QF valide sin conexión con PIN propio? | DIRIS y tu QF asesor | Validación del QF |
| ¿Cuántas cajas tiene una botica típica y cuánto dura un corte de internet? | Dueños | Límite de 48 horas y caja designada |

## 10. Siguiente paso

Con esto la planificación alcanza para construir la **prueba 1 de la Fase 0**: dos cajas y un servidor que venden sin internet, se reconectan y cuadran. Es el riesgo más alto del proyecto y conviene resolverlo antes de invertir en pantallas.
