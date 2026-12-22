# 01 · Definiciones base

*Paso 0.1 (Descubrimiento). Corte: 2026-12-22. Estado: **aprobado por el usuario (puerta 1), 2026-12-22**. Normas, multas y enlaces están en `reports/`; aquí solo se citan los códigos.*

Secciones: 1 Problema · 2 Actores · 3 Glosario · 4 Alcance · 5 Restricciones · 6 Integraciones · 7 Datos sensibles · 8 Decisiones · 9 Supuestos · 10 Preguntas abiertas · 11 Contradicciones de las fuentes

## 1. Problema y usuarios

Una botica independiente necesita dos cosas a la vez: vender rápido por caja, blíster o unidad, y demostrar en una inspección que cumplió las reglas (lote y vencimiento en cada salida, receta aprobada por un QF, precios informados, temperatura registrada).

- **Cliente que paga:** el propietario de una botica independiente, al inicio con un solo local.
- **Usuarios diarios:** unas 4 personas por local, algunas con poca experiencia en sistemas.
- **Éxito del piloto:** una botica real vende, cierra caja, emite comprobantes y prepara su inspección con el sistema, sin llevar un registro paralelo de lo que el MVP cubre.

## 2. Actores

Una persona puede tener varios roles. Cada acción queda a su nombre. "Propietario" no equivale a "QF" salvo que tenga ambos roles.

| Actor | Puede | No puede |
|---|---|---|
| **Propietario** | Configurar, crear usuarios, aprobar precios, descuentos y ajustes, ver caja y márgenes | Aprobar recetas u ofrecer alternativas si no es QF |
| **QF director técnico (DT)** | Aprobar recetas, ofrecer alternativas, liberar lotes inmovilizados, llevar el libro de ocurrencias, notificar SRA. Uno por local | Ausentarse sin registro |
| **QF asistente** | Aprobar recetas y ofrecer alternativas, con el DT o en su ausencia | Actuar antes de que se comunique su ingreso a la autoridad |
| **Técnico** | Vender sin receta, registrar la receta y dejar la venta en espera, recibir mercadería, contar | Aprobar recetas, ofrecer alternativas a lo recetado |
| **Cajero** | Cobrar, emitir comprobantes, abrir y cerrar su turno de caja | Dispensar; anular o cambiar precios sin permiso |
| **Almacén** | Registrar recepción, lote y vencimiento, contar, preparar bajas de mercadería | Devolver productos a la venta sin decisión del QF |
| **Contador (rol)** | Consultar y exportar ventas, compras, inventario y bajas | Ver recetas o datos de pacientes |
| **Operador de plataforma** (tú) | Dar de alta empresas, publicar versiones y reglas, ver el estado técnico | Ver datos de una empresa sin su autorización, plazo límite y registro |
| **Cliente final** | Consultar y descargar sus comprobantes en internet | Entrar al sistema; no tiene app |

## 3. Glosario

Un nombre por concepto. Las specs, pantallas y mensajes usan estos términos y no sus sinónimos.

**Organización y equipos**

| Término | Significado | No usar |
|---|---|---|
| **Empresa** | Cliente del SaaS, identificado por su RUC. Es la frontera de aislamiento | Inquilino, tenant, cuenta |
| **Local** | Establecimiento con autorización sanitaria propia. Una empresa tiene uno o más | Sucursal, tienda |
| **Equipo** | PC o celular autorizado de un local | Terminal, dispositivo |
| **Puesto de caja** | Equipo que cobra y emite comprobantes con su propia serie | "Caja" a secas |
| **Turno de caja** | Periodo entre apertura y cierre de un usuario en un puesto de caja | Sesión |
| **Turno del QF** | Periodo en que un QF está presente y es responsable | - |

**Productos y existencias**

| Término | Significado | No usar |
|---|---|---|
| **Producto** | Medicamento u otro artículo de una marca, concentración, forma y laboratorio | Artículo, ítem |
| **DCI** | Nombre del principio activo. "Genérico en DCI" es el que se vende con ese nombre | - |
| **Presentación** | Forma de vender un producto: caja, blíster o unidad, con equivalencia y precio propios. Siempre "presentación caja" | Empaque |
| **Unidad mínima** | La menor unidad vendible (tableta, frasco). Toda existencia se cuenta en ella, en números enteros | Fracción |
| **Lote** | Código que imprime el fabricante, con su vencimiento | - |
| **Partida** | Un lote recibido en una compra concreta: suma proveedor, documento y costo. El mismo lote en dos compras son dos partidas | Usar "lote" para esto |
| **Movimiento** | Entrada o salida de una partida, en unidad mínima. No se edita ni se borra | Transacción |
| **Saldo** | Suma de los movimientos. **Kardex** es la lista de movimientos con su saldo | Stock |
| **Conteo** | Registro de lo contado físicamente en un instante | - |
| **Ajuste** | Movimiento con motivo y autorización que corrige una diferencia | - |
| **Inmovilizar** | Impedir la venta, el traslado y el ajuste de una partida hasta que un QF la libere | Bloquear (ver abajo) |
| **Baja de mercadería** | Retiro definitivo, con acta | "Baja" a secas |
| **FEFO** | Sale primero lo que vence primero | FIFO |

**Venta, receta y comprobantes**

| Término | Significado | No usar |
|---|---|---|
| **Condición de venta** | Receta especial, con receta, sin receta solo en botica, o sin receta en comercios | Tipo de venta |
| **Controlado** | Producto de las listas II A, II B, III A, III B, III C, IV A, IV B o VI | Psicotrópico, como término general |
| **Receta común** | La única que admite el MVP. La **especial** y la **retenida** son de controlados | - |
| **Venta en espera** | Venta sin cerrar que aguarda al QF. No mueve existencias ni dinero | Pendiente |
| **Aprobar** | Acto del QF, con su propia credencial, sobre un producto con receta | Validar, visar |
| **Rótulo** | Etiqueta de lo vendido por unidad | - |
| **Importe total** | Suma de la venta con impuestos, antes del redondeo | - |
| **Importe cobrado** | Lo que entra por cada medio de pago. **Redondeo** = importe total menos importe cobrado | - |
| **Gravado / inafecto** | Producto que paga IGV / que no paga IGV por norma, con sustento y vigencia | Exonerado |
| **Comprobante** | Boleta, factura, nota de crédito o de débito | Ticket |
| **Serie** | Prefijo de numeración de comprobantes, exclusivo de un puesto de caja | - |
| **Boleta diaria** | La boleta única al cierre por las ventas de hasta S/ 5 sin boleta | - |
| **Baja de comprobante** | Anulación ante SUNAT de un comprobante no entregado | Anular, a secas |
| **PSE** | Empresa autorizada que envía los comprobantes a SUNAT | "Proveedor" |
| **Proveedor** | Quien vende mercadería a la botica (normalmente una droguería) | - |

**Registros y sincronización**

| Término | Significado |
|---|---|
| **Maestro / hecho** | Maestro: dato que se edita en el servidor (producto, precio, usuario). Hecho: operación que solo se agrega (venta, movimiento, asiento) |
| **Operación** | Hecho completo creado en un equipo, con **código único**. Se guarda entero o no se guarda |
| **Asiento** | Entrada numerada de un libro (ocurrencias; más adelante, controlados). El número lo asigna el servidor |
| **Expediente** | Caso abierto con plazo, acciones y cierre: producto sospechoso, SRA, incidencia de temperatura, incidente de datos |
| **Bloqueo / aviso** | Bloqueo: la acción no se completa. Aviso: puede seguir y queda registro |
| **Aceptada / aceptada con observación / rechazada** | Las tres respuestas del servidor a una operación. Una venta ocurrida nunca se rechaza por saldo o precio |

## 4. Alcance

**MVP = piloto sin controlados**, para una empresa de un solo local: 83 RF y 7 PL (lista en `02-requerimientos.md`). Cubre venta, receta común, lotes, recepción, conteo, bajas de mercadería, turno de caja, comprobantes, precios a DIGEMID, temperatura, libro de ocurrencias, SRA y paquete de inspección.

| Queda fuera | Por qué | Cuándo |
|---|---|---|
| Venta y registro de controlados: RF-050, RF-067 a RF-073 | Decisión 3. Exigen libro, balance y consultas a la autoridad sin responder | Tras el piloto, antes de vender a más boticas |
| Cobro de suscripción, planes y prueba gratis: PL-03 a PL-06, PL-12 | Con una botica no hacen falta (propuesta) | PL-12 en segunda etapa; el resto, antes de vender |
| Genéricos esenciales, canjes, reclamos, documentos de calidad, varios locales, delivery, historial de clientes, servicios | Segunda y tercera etapa del catálogo | Según `02`, sección 3 |
| App para el cliente final | Decisión 2 | No prevista |
| Teleconsulta, laboratorio, pruebas rápidas, comisiones por marca, sorteos, recomendación de tratamientos con IA | Prohibidos o en zona gris | No construir |

**Efecto sobre la botica piloto.** RF-016 reconoce un controlado e impide registrarlo y venderlo. Por eso la botica piloto no debe vender controlados; si los vende, esas ventas y existencias quedarían fuera del sistema (P-01).

## 5. Restricciones

- **Alojamiento:** VPS. Si está fuera del Perú, hay flujo transfronterizo de datos de salud, que cada botica debe comunicar a la autoridad (P-14).
- **Presupuesto:** hasta US$ 50 al mes en servidores durante el piloto, sin PSE ni agentes. **Tensión para el paso 0.3:** la arquitectura previa propone un VPS de US$ 40 a 48, más uno de pruebas, almacenamiento de archivos y respaldos en otro proveedor. No se resuelve aquí.
- **Tecnología decidida:** backend en Rust y app móvil para el personal. El resto de la arquitectura previa es propuesta y se decide en 0.3.
- **Mantenimiento:** una sola persona, con agentes. No hay guardia: el puesto de caja debe seguir vendiendo si el servidor cae.
- **Normativa:** sanitaria (DIGEMID, DIRIS), tributaria (SUNAT) y de datos personales. Las reglas cambian con fecha de vigencia. La más próxima: desde el **2027-01-01**, cada nota de crédito afecta un solo comprobante y cambia el conteo del plazo de baja de comprobante (RS 48-2026).
- **Idioma y formato:** español del Perú, soles, hora de Lima.
- **Plazo:** no definido (P-15).

## 6. Integraciones externas

"No se sabe" significa que las fuentes revisadas no lo dicen.

| Integración | Para qué | Ambiente de pruebas | En el MVP |
|---|---|---|---|
| **PSE** (por elegir) | Enviar comprobantes a SUNAT y recibir respuestas | No se sabe: exigirlo como condición al elegirlo (P-08) | Sí, RF-080 a RF-088 |
| **SUNAT** directo | Emisión propia | No se sabe; confirmar cuando se necesite | No |
| **DIGEMID, reporte de precios** | Archivo mensual que la botica sube | No se sabe. Se probará con un archivo revisado a mano | Sí, solo genera el archivo (RF-093 a RF-095) |
| **DIGEMID, catálogo de productos** | Códigos y datos de productos | No aplica: descarga. El sitio no se pudo abrir en la investigación (P-10) | Sí, RF-017 |
| **DIGEMID, alertas** | Lotes con problemas | No aplica. Lectura automática sin confirmar | Registro manual, RF-110 |
| **Consulta de RUC y DNI** | Completar datos del cliente | No se sabe; sin proveedor elegido | Opcional: siempre se puede escribir a mano |
| **Yape, Plin, tarjeta** | Cobrar | No aplica: sin conexión automática | Solo número de operación, RF-076 |
| **Almacenamiento de archivos y respaldos** | XML, recetas, copias | Se decide en 0.3 | Sí |

## 7. Datos sensibles y aislamiento

| Dato | Sensibilidad | Quién lo ve |
|---|---|---|
| Recetas, pacientes, SRA | Dato de salud, máxima | QF. El técnico, solo la receta que está registrando o atendiendo |
| Nombre y documento en comprobantes | Personal | Cajero al emitir, propietario, contador |
| Costos, márgenes, cierres | Comercial | Propietario y roles con permiso |
| Credenciales, PIN, claves del PSE | Secreto | Nadie en texto legible |

- **Entre empresas:** ninguna empresa ve ni modifica datos de otra (PL-02). Una filtración entre empresas es el peor defecto posible.
- **Por local y por equipo:** cada equipo recibe solo lo que su función necesita. El celular del propietario no recibe recetas; el de almacén no recibe ventas ni montos.
- **Venta anónima por defecto** (RF-111). El MVP no guarda historial de compras por cliente.
- **Soporte:** el operador entra solo con autorización, plazo límite y registro (PL-09).
- **Hueco legal:** el derecho del paciente a pedir, corregir o eliminar sus datos está en RF-115, segunda etapa, pero el piloto ya guarda recetas. Se propone un procedimiento manual (P-14).

## 8. Decisiones del usuario (2026-12-22)

| N.º | Decisión | Estado |
|---|---|---|
| D-01 | SaaS para muchas boticas; el alquiler es la modalidad principal | Decidido |
| D-01b | La venta es un servidor exclusivo con mantenimiento anual | **Propuesta nuestra, sin confirmar** (P-16) |
| D-02 | Backend en Rust, alojado en un VPS, con app móvil solo para el personal de la botica | Decidido |
| D-03 | MVP = piloto sin controlados. Fuera: RF-050 y RF-067 a RF-073. Dentro: RF-016, para reconocerlos e impedir su registro y venta | Decidido |
| D-04 | Aprueba y mantiene solo el usuario, con agentes | Decidido |
| D-05 | Puede consultar a un contador y a un dueño de botica. No tiene QF para validar | Decidido |
| D-06 | Hasta US$ 50 al mes en servidores durante el piloto, sin PSE ni agentes | Decidido |
| D-07 | Antes de la arquitectura se define el estilo visual, para celular y escritorio (`05-estilo-ui.md`) | Decidido |
| D-08 | Celular del piloto: web instalable, no app nativa. Sin internet se recibe y se cuenta en el puesto de caja | Decidido |
| D-09 | Alojamiento fuera del Perú con dos proveedores, dentro de los topes de `03-arquitectura.md` 5.2 | Decidido |
| D-10 | Se acepta perder lo no enviado si roban o se daña la PC del puesto de caja | Decidido |
| D-11 | El PSE se elige antes de la spec de comprobantes, con ambiente de pruebas, numeración sin internet y contenido claro de la boleta impresa | Decidido |
| D-12 | Rama `main`; cada spec entra por pull request | Decidido |
| D-13 | El desarrollo de las specs de producto (desde la 002) se hace en otra conversación, que empieza al aprobarse el backlog | Decidido |
| D-14 | Backlog aprobado: 47 specs; compromiso hasta el hito 3 y revisión del resto al cerrarlo | Decidido |
| D-15 | Ensayo en la botica al cerrar el hito 3, en paralelo con su sistema actual, sin recetas ni datos de clientes | Decidido |
| D-16 | Sin QF, las reglas sanitarias con dos lecturas se programan con la más estricta activa, con vigencia, y siguen `pendiente QF` | Decidido |

## 9. Supuestos

Se trabaja con ellos hasta que alguien los corrija.

| N.º | Supuesto |
|---|---|
| S-01 | Los precios de venta incluyen IGV y tienen dos decimales como máximo |
| S-02 | La moneda más pequeña que circula es de S/ 0.10; por eso el efectivo se redondea hacia abajo a ese múltiplo |
| S-03 | La tasa total del IGV es 18% en las fechas de los casos de oro |
| S-04 | En el MVP el QF aprueba recetas solo en un puesto de caja, no desde su celular (ver C-05) |
| S-05 | El celular del piloto usa la web instalable (D-08): panel del propietario, recepción, conteo, y temperatura, alertas y SRA del QF |
| S-06 | Una botica hace unas 150 ventas al día y tiene de 1 a 3 puestos de caja |
| S-07 | La botica piloto conserva en papel lo que el MVP no cubre (reclamos, quejas, POE, capacitación) |

## 10. Preguntas abiertas

Impacto: **Alto** cambia el alcance o un cálculo; **Medio** cambia una regla; **Bajo** se puede ajustar después.

| N.º | Pregunta | Responde | Impacto | Afecta |
|---|---|---|---|---|
| P-01 | ¿La botica piloto vende controlados? Si vende, ¿acepta otro sistema para ellos o buscamos otra botica? ¿Qué se hace con las existencias si una norma convierte un producto en controlado durante el piloto? | Dueño; la segunda parte, QF | Alto | Alcance, RF-016 |
| P-02 | ¿Quién será el QF que valide las reglas sanitarias? Propuesta: el DT de la botica piloto, que por ley debe existir | Usuario | Alto | CO-05, CO-10, RF-059 a RF-064 |
| P-03 | ¿Qué régimen tributario tiene la botica piloto? Si es Nuevo RUS no emite factura y cambia el desglose del IGV | Dueño, contador | Alto | RF-002, RF-080, CO-03 |
| P-04 | ¿El IGV se redondea por línea o sobre el total gravado? ¿Y en la boleta diaria? | Contador; confirmar con el PSE | Alto | CO-03, CO-07 |
| P-05 | ¿El comprobante muestra el importe total sin redondear y el redondeo aparte? En pago mixto, ¿se redondea solo el tramo en efectivo? | Contador | Alto | CO-01, CO-02 |
| P-06 | ¿La boleta diaria es una por local o una por puesto de caja? Si es por local, ¿quién la emite cuando un puesto cierra sin internet? | Contador | Alto | CO-07 |
| P-07 | ¿Los umbrales de S/ 5 y S/ 700 se comparan con el importe total o con el cobrado? ¿Cuenta el impuesto a la bolsa? | Contador | Medio | CO-06, CO-07 |
| P-08 | ¿Qué PSE usaremos? ¿Acepta comprobantes numerados sin internet y enviados después? ¿Tiene ambiente de pruebas y cuánto cuesta? | Usuario, consultando a los PSE | Alto | RF-055, RF-080, RF-081 |
| P-09 | Si el envase dice "vence 12/2026", ¿se puede vender hasta el 31/12/2026? | QF, DIGEMID | Medio | RF-041, CO-05 |
| P-10 | ¿Cuál es la plantilla vigente de precios, de dónde se baja el catálogo y cuál es la lista vigente de controlados? | Usuario, consulta a DIGEMID | Alto | RF-016, RF-017, RF-093, RF-094 |
| P-11 | ¿Es aceptable que el QF apruebe sin internet con su PIN? | QF, DIRIS | Medio | RF-055, RF-061 |
| P-12 | ¿Qué vigencia aplica si el prescriptor no la escribió? ¿El último día cuenta? ¿Se exige hoy guardar un año la receta común? | QF, DIRIS | Medio | RF-060, RF-064, CO-10 |
| P-13 | ¿Un blíster entero necesita rótulo, o solo las unidades sueltas? | QF | Medio | RF-054, CO-04 |
| P-14 | ¿Qué contrato, aviso de flujo transfronterizo y procedimiento manual de derechos del paciente necesita el piloto? | Abogado (el usuario debe conseguirlo) | Medio | PL-11, RF-112, sección 7 |
| P-15 | ¿Cuándo empieza el piloto y es gratuito? | Usuario | Medio | PL-03 a PL-06 |
| P-16 | ¿Confirmas la venta como servidor exclusivo con mantenimiento anual? | Usuario | Bajo | D-01b |
| P-17 | ¿La botica piloto es microempresa? Si no lo es, los genéricos esenciales (RF-098 a RF-100) son obligatorios y convendría adelantarlos | Dueño, contador | Alto | Alcance |
| P-18 | ¿Cuántos puestos de caja hay, qué equipos e impresora usan y cuánto duran los cortes de internet? | Dueño | Medio | RNF-01, RNF-11 |
| P-19 | ¿Cuántos años se guardan los comprobantes? ¿Qué bolsas pagan el impuesto? | Contador | Bajo | RF-087, RF-133 |

## 11. Contradicciones y ajustes de las fuentes

| N.º | Qué dicen | Tratamiento aquí |
|---|---|---|
| C-01 | Sin internet: "un día completo" (requerimientos, RG-02), "48 horas" (modelo de datos), "varios días" sin validar suscripción (PL-06) | RNF-01 propone 48 horas. PL-06 es otro asunto y se pospone |
| C-02 | Pérdida máxima: "hasta el último día trabajado" (RG-04) contra "minutos, no días" (arquitectura). Además, lo no sincronizado se pierde si roban el puesto de caja | RNF-04 separa servidor y equipo |
| C-03 | RF-016 pide "aplicar las reglas de esa lista" y RF-064 archivar 2 años las recetas de controlados; el MVP no los vende | Se redactan para el MVP: bloquear, y archivar solo receta común |
| C-04 | La arquitectura pone todos los PL menos PL-12 en la primera etapa | Para el piloto quedan 7; aprobado con el backlog (puerta 3) |
| C-05 | La arquitectura permite aprobar recetas en un celular dentro de la botica; el modelo de datos no envía recetas al celular del QF | S-04: solo en el puesto de caja |
| C-06 | RF-045 exige autorización para todo ajuste; la regla de conteo fija el saldo en el instante contado | CO-09 supone que el saldo cambia al autorizar. Confirmar en 0.3 |
| C-07 | RF-081 pide enviar "el mismo día"; sin internet se admiten 48 horas | Mismo día si hay conexión; en otro caso, al reconectar y dentro del plazo legal |
| C-08 | Presupuesto de D-06 contra servidores propuestos | Sección 5; se resuelve en 0.3 |
