# Catálogo de ataques

Formato del Anexo A de la metodología. Cada fila es una prueba: qué se hace y, tras la flecha, qué debe pasar. El paso 11 de cada spec agrega los ataques que funcionaron y no estaban. En cada spec de nivel A el adversario elige unas 15 pruebas, primero las de su módulo. Los módulos M-NN están en `docs/03-arquitectura.md`, sección 1.2. **(P-NN)**: el resultado depende de una pregunta abierta de `docs/01-definiciones-base.md`; no se programa la prueba hasta tener la respuesta.

| Módulo | Ataques | Origen (spec del hallazgo) |
|---|---|---|
| M-01 Aislamiento | Con sesión de la empresa A, cambiar en la URL y en el cuerpo el identificador de venta, receta, comprobante, usuario y archivo por uno de la empresa B → "no existe", con igual texto que un código inventado | 0.2 |
| M-01 Aislamiento | Recorrer todas las tablas con el usuario de base de datos de la aplicación, sin empresa fijada y con la empresa A fijada → 0 filas ajenas leídas, insertadas, cambiadas o borradas. Una tabla nueva sin regla hace fallar la prueba | 0.2 |
| M-01 Aislamiento | Crear una venta de la empresa A que apunta a un producto, partida o cliente de la empresa B → rechazo, sin revelar que ese registro existe | 0.2 |
| M-01 Aislamiento | 200 solicitudes alternadas de A y B sobre la misma conexión reutilizada, con un error a mitad de una → ninguna respuesta mezcla empresas | 0.2 |
| M-01 Aislamiento | Tareas sin usuario (envío a SUNAT, revisión nocturna, exportación) con A y B a la vez → cada archivo, serie y clave del PSE corresponde a su empresa | 0.2 |
| M-01 Soporte | Operador entra sin autorización, con autorización vencida hace 1 segundo y con la sesión abierta cuando el plazo termina → bloqueo en los tres casos y registro del intento | 0.2 |
| M-02 Permisos | Llamar directo al servidor, sin pantalla, por cada rol y cada acción de RF-008: el cajero cambia un precio, el contador abre una receta, almacén pide ventas → bloqueo y registro | 0.2 |
| M-02 Permisos | Un propietario se da a sí mismo el rol de QF sin título registrado; un técnico agrega un rol a su propio usuario → bloqueo | 0.2 |
| M-02 Permisos | Tope de descuento de 10%: pedir 10.01%, -5%, dos descuentos de 9% seguidos y un descuento en soles equivalente a 12% → bloqueo en los cuatro | 0.2 |
| M-02 Sesiones | Desactivar a un usuario con la sesión abierta en el celular y en un puesto de caja → la siguiente solicitud al servidor falla; el puesto sin internet lo bloquea al conectarse y sus operaciones intermedias llegan con observación | 0.2 |
| M-02 Sesiones | Probar los 10,000 PIN de 4 cifras en un puesto sin internet, reiniciando el programa y adelantando el reloj → el bloqueo por intentos se mantiene | 0.2 |
| M-03 Bitácora | Con el usuario de la aplicación, intentar UPDATE, DELETE y TRUNCATE sobre bitácora, movimientos, asientos y comprobantes → la base de datos lo niega | 0.2 |
| M-03 Bitácora | Alterar un asiento directamente en la base, borrar el último e intercambiar dos → la verificación señala el punto exacto en los tres casos | 0.2 |
| M-03 Bitácora | Hacer fallar el guardado de la bitácora durante un cambio de precio y durante la lectura de una receta → la acción tampoco se completa | 0.2 |
| M-03 Bitácora | Corregir con motivo vacío, de solo espacios o de 1 MB → se pide un motivo válido; el dato original no cambia | 0.2 |
| M-03 Libro de ocurrencias | 20 asientos creados a la vez desde dos equipos, con uno que falla a mitad → números consecutivos, sin repetidos ni huecos | 0.2 |
| M-04 Sincronización | Enviar la misma venta 5 veces, dos de ellas al mismo tiempo → una venta, un comprobante, una salida por partida, y la misma respuesta las 5 veces | 0.2 |
| M-04 Sincronización | Reenviar el mismo código único con otro contenido (S/ 10.00 y luego S/ 1.00) → queda la primera; la segunda se aparta para revisión, no se ignora en silencio | 0.2 |
| M-04 Sincronización | Usar en la empresa B un código único que ya existe en la empresa A → B guarda la suya y nada revela la de A | 0.2 |
| M-04 Sincronización | Entregar en orden inverso: nota de crédito antes que su boleta, entrega de receta antes que la receta, cierre antes que las ventas → mismo resultado final que en orden | 0.2 |
| M-04 Sincronización | Matar el programa del puesto entre guardar la venta, los pagos, las salidas y el comprobante, un corte por cada punto → al reabrir está todo o no hay nada; ningún número de comprobante usado dos veces | 0.2 |
| M-04 Sincronización | Cortar la red después de que el servidor guardó y antes de que respondiera → el puesto reenvía y no se duplica | 0.2 |
| M-04 Sincronización | Un envío de 50 operaciones con la número 23 dañada → las otras 49 se guardan, la 23 se aparta con aviso y la cola no se detiene | 0.2 |
| M-04 Descarga de cambios | Dos cambios simultáneos: el 501 se confirma después del 502 y el puesto descarga en medio. El 501 inmoviliza un lote → el puesto recibe ambos | 0.2 |
| M-04 Descarga de cambios | Cortar la descarga en la mitad de una página y a mitad de guardarla → al reanudar no falta ningún cambio | 0.2 |
| M-04 Descarga de cambios | Restaurar el servidor a 15 minutos antes, con puestos que ya tenían cambios posteriores → el sistema detecta el retroceso, los puestos vuelven a enviar y no se salta ningún cambio nuevo | 0.2 |
| M-04 Reloj | Puesto con el reloj 20 minutos adelantado, 3 horas atrasado y en el año 2099 → las horas se corrigen por desfase; un salto sin conexión marca las operaciones para revisión | 0.2 |
| M-04 Reloj | Sin internet, atrasar la fecha un mes para vender un lote vencido o una receta fuera de vigencia → el equipo detecta el retroceso, bloquea esa venta y lo registra | 0.2 |
| M-04 Equipos | Copiar el disco de un puesto a otra PC y conectar las dos; restaurar un puesto desde una copia de ayer → se detecta la identidad repetida o el retroceso y no se emite dos veces B001-101 | 0.2 |
| M-04 Equipos | Revisar lo que guarda el celular de almacén y el del propietario → no hay recetas, y en el de almacén tampoco montos | 0.2 |
| M-04 Equipos | Vender 48 h sin conexión a 10 veces el ritmo normal, llenar el disco y reconectar → aviso antes de llenarse, 0 operaciones perdidas | 0.2 |
| M-05 Reglas con vigencia | Umbral que cambia el 01/01/2027 a las 00:00: vender a las 23:59:59 y a las 00:00:00, hora de Lima, con el servidor en UTC → cada venta usa la regla de su fecha | 0.2 |
| M-05 Reglas con vigencia | Venta sin internet del 31/12 que llega el 02/01 → se revisa con la regla del 31/12, no con la de la llegada | 0.2 |
| M-05 Reglas con vigencia | Publicar dos valores con vigencias que se cruzan, un hueco de un día entre ambas, y una vigencia pasada → no se publica y se explica por qué | 0.2 |
| M-05 Reglas con vigencia | Cambiar una tasa y reimprimir un comprobante de ayer → mismos importes que el original | 0.2 |
| M-05 Reglas con vigencia | Puesto que no descargó la regla nueva y cruza la medianoche → vende con la anterior y el servidor acepta con observación | 0.2 |
| M-06 Vencimiento | Lote que vence el 28/02/2027: vender a las 23:59 de ese día y a las 00:00 del 01/03/2027, sin internet y sin reiniciar el programa → permitido y luego bloqueado | 0.2 |
| M-06 Vencimiento | Envase que solo dice "02/2028" (año bisiesto) y "12/2026" → se guarda que el día no figura; el último día de venta sale de la regla **(P-09)** | 0.2 |
| M-06 Vencimiento | Venta en espera creada a las 23:50 con un lote que vence ese día y cobrada a las 00:05 → se revisa al cobrar y se bloquea | 0.2 |
| M-06 Lote | Dos compras del mismo lote con costos distintos; el mismo código de lote en dos laboratorios → partidas separadas, sin mezclar costo ni rastreo | 0.2 |
| M-06 Lote | Dos partidas con igual vencimiento → siempre sale la misma primero, en todos los equipos | 0.2 |
| M-06 Lote inmovilizado | Vender y ajustar una partida inmovilizada, por pantalla y directo al servidor; liberarla como propietario que no es QF o sin motivo → bloqueo en todos. Si la venta ocurrió sin internet, se acepta con observación y aviso | 0.2 |
| M-06 Saldo | Dos puestos con conexión venden a la vez la última unidad → ninguna venta desaparece; el saldo final es la suma de movimientos y el aviso sale una sola vez | 0.2 |
| M-06 Saldo | Vender 0, -1, 1.5 y 9,999,999,999 unidades; 1 caja de una presentación con equivalencia 0 → rechazo antes de crear movimientos | 0.2 |
| M-06 Saldo | Cambiar la equivalencia de la caja de 100 a 50 después de vender → se exige una presentación nueva; el kardex anterior no cambia | 0.2 |
| M-06 Saldo | 7 unidades repartidas en tres partidas de 3, 3 y 1 → tres salidas que suman 7, y si falla la tercera no queda ninguna | 0.2 |
| M-07 Conteo | Venta tardía de las 10:05 que llega después de autorizar el ajuste de un conteo de las 10:20 → el saldo no cambia; la diferencia mostrada sí se recalcula | 0.2 |
| M-07 Conteo | Contar la misma partida dos veces, desde dos celulares, con 2 minutos de diferencia → no se suman dos ajustes | 0.2 |
| M-07 Conteo | Venta y conteo con la misma hora exacta → el orden es siempre el mismo, sin importar cuál llega primero | 0.2 |
| M-07 Conteo | Cerrar el acta con un puesto que lleva 6 horas sin enviar → bloqueo que nombra al puesto | 0.2 |
| M-07 Conteo | Contar una partida con saldo -2, dejar una partida sin contar y escribir 0 en otra → "sin contar" no equivale a cero | 0.2 |
| M-07 Ajustes | Ajustar sin motivo, autorizarse a sí mismo sin permiso y autorizar dos veces el mismo ajuste → bloqueo; un solo movimiento | 0.2 |
| M-08 Costo | Comprar 10 cajas de 100 a S/ 15.00 más 1 de bonificación → costo de 150.00 entre 1,100 unidades (0.13636...), sin redondear a 0.14 al guardar | 0.2 |
| M-08 Costo | 3 unidades por S/ 10.00, vendidas una por una → la suma de los costos de salida es 10.00, no 9.99 | 0.2 |
| M-08 Costo | Compra bonificada al 100%, línea con cantidad 0 y costo negativo → costo 0 válido en la primera; rechazo en las otras dos | 0.2 |
| M-09 Redondeo | Cobrar en efectivo S/ 0.60, 4.60, 8.20 y 16.40 → se cobra lo mismo. En coma flotante, 8.20 se convierte en 8.10 | 0.2 |
| M-09 Redondeo | Efectivo por 0.09, 0.10, 0.11, 9.99 y 10.00 → cobra 0.00, 0.10, 0.10, 9.90 y 10.00; nunca más que el importe total | 0.2 |
| M-09 Redondeo | 150 ventas en efectivo con 0.09 de redondeo → S/ 13.50 registrados como redondeo y 0.00 de faltante en el cierre | 0.2 |
| M-09 IGV | Para todo importe gravado de 0.01 a 1,000.00 → base más IGV es exactamente el importe, y ninguno es negativo | 0.2 |
| M-09 IGV | 100 líneas gravadas de S/ 0.10 → sobre el total: base 8.47, IGV 1.53; por línea: base 8.00, IGV 2.00. Debe salir solo la lectura elegida **(P-04)** | 0.2 |
| M-09 IGV | Producto inafecto cuyo sustento venció ayer, y otro sin documento de sustento → se trata como gravado o se pide el sustento; nunca inafecto por omisión | 0.2 |
| M-09 IGV | Descuento de S/ 1.00 repartido entre tres líneas iguales, con una inafecta → las partes suman 1.00 y el IGV solo cambia en lo gravado | 0.2 |
| M-09 Pago mixto | Venta de S/ 12.69: Yape 12.60 y 0.09 en efectivo → efectivo cobrado 0.00, redondeo 0.09, venta cerrada **(P-05)** | 0.2 |
| M-09 Pago mixto | Yape por más que el total, dos Yape con el mismo número de operación, tarjeta con importe negativo y pagos que suman 0.01 menos → bloqueo; el vuelto solo sale del efectivo | 0.2 |
| M-09 Bolsa | Medicamento de S/ 4.80 más una bolsa; devolver después solo el medicamento → impuesto de S/ 0.50 en línea aparte, sin devolverlo; si paga IGV, lo confirma el contador **(P-07, P-19)** | 0.2 |
| M-10 Series | Dos ventas simultáneas en un puesto; asignar B001 a dos puestos; reemplazar un equipo robado que tenía 3 boletas sin enviar → sin números repetidos; el reemplazo recibe serie nueva | 0.2 |
| M-10 Umbrales | Boleta de 700.00, 700.01 y, en la zona de reintegro, 350.00 y 350.01; subir de 700.00 a 700.01 cuando ya se cobró → bloqueo sin documento en 700.01 y 350.01, revisado al emitir | 0.2 |
| M-10 Umbrales | Documento "00000000", RUC con dígito verificador errado, nombre de un espacio o con `&`, `<`, `ñ` y emojis → rechazo de los inválidos; el XML sale bien formado con los demás | 0.2 |
| M-10 Régimen | Empresa en Nuevo RUS pide una factura directo al servidor; cambio de régimen con ventas sin enviar → bloqueo; lo ya emitido no cambia | 0.2 |
| M-10 Envío | El PSE responde error 500, tarda 60 segundos, acepta pero se corta, o responde dos veces → un solo comprobante ante SUNAT, sin cambiar de número | 0.2 |
| M-10 Envío | Factura del 31/01/2027 a las 23:50, sin internet hasta el 03/02 a las 23:59 y hasta el 04/02 a las 00:01 → días que quedan contados en hora de Lima; vencida la segunda | 0.2 |
| M-10 Envío | Respuesta del PSE con un comprobante de otra empresa o con XML que declara una entidad externa → se aparta y no se procesa | 0.2 |
| M-10 Boleta diaria | Ventas de 5.00 y 5.01; dos cierres seguidos; una venta de 3.00 que llega después del cierre; boleta individual pedida a última hora → cada venta en un solo comprobante, ninguna fuera **(P-06, P-07)** | 0.2 |
| M-11 Notas de crédito | Dos notas simultáneas de S/ 30 sobre una boleta de S/ 50; nota por más unidades que las vendidas; una nota contra dos comprobantes → solo pasa una de las dos primeras; las demás se bloquean | 0.2 |
| M-11 Notas de crédito | Corregir una venta que salió de dos partidas, una ya vencida → cada unidad vuelve a su partida de origen e inmovilizada, sin crear saldo vendible | 0.2 |
| M-11 Notas de crédito | Devolver una venta en efectivo de 12.69 cobrada a 12.60 → sale 12.60 del turno abierto, no 12.69, y el turno cerrado de ayer no cambia **(P-05)** | 0.2 |
| M-11 Baja de comprobante | Baja en el último minuto del plazo y un minuto después, con comprobantes del 31/12/2026 y del 01/01/2027; baja de uno ya entregado → regla según fecha de emisión; el entregado va a nota de crédito | 0.2 |
| M-12 Turno de caja | Cerrar con una venta en espera, con otra a medio cobrar y desde dos ventanas a la vez → un solo cierre; las ventas quedan en un turno y solo en uno | 0.2 |
| M-12 Turno de caja | Turno que cruza la medianoche, retiro mayor que el efectivo esperado y retiro negativo → el turno conserva sus ventas; los retiros inválidos se bloquean | 0.2 |
| M-13 Aprobación del QF | Aprobar con la sesión del técnico, reutilizar una aprobación en otra venta, repetir la misma solicitud y aprobar 1 producto cuando la receta tiene 2 → una aprobación vale para un producto de una venta | 0.2 |
| M-13 Aprobación del QF | Aprobar 21 cápsulas y luego cambiar la venta a 42, a otra concentración o a otro producto → la aprobación se anula y se pide de nuevo | 0.2 |
| M-13 Aprobación del QF | Cerrar el turno del QF entre la aprobación y el cobro; desactivar al QF mientras el puesto está sin internet → bloqueo en el primero; aceptada con observación en el segundo **(P-11)** `pendiente QF` | 0.2 |
| M-13 Aprobación del QF | Abrir turno del mismo QF en dos equipos, o turno de 30 horas sin salida → aviso; no hay dos responsables sin constancia | 0.2 |
| M-13 Receta | Receta sin fecha, con fecha futura, de hace 10 años y con vigencia anterior a la emisión → bloqueo que dice qué falta **(P-12)** `pendiente QF` | 0.2 |
| M-13 Receta | Receta de 21: entregar 14 en el puesto 1 y 14 en el puesto 2, ambos sin internet → se aceptan las dos y se avisa el exceso de 7; con conexión, la segunda se limita a 7 | 0.2 |
| M-13 Alternativas | Receta con "no sustituir"; alternativa inmovilizada, vencida, sin precio o con otra concentración → no se ofrece como equivalente `pendiente QF` | 0.2 |
| M-14 Custodia de recetas | Subir como receta un ejecutable renombrado .jpg, una imagen de 200 MB, un SVG con código y una foto con ubicación → rechazo o limpieza; el archivo guardado está cifrado y sin ubicación | 0.2 |
| M-14 Custodia de recetas | Abrir la dirección directa de una imagen sin sesión, con sesión de cajero y con un enlace de ayer → bloqueo en los tres | 0.2 |
| M-14 Datos en registros y errores | Provocar un fallo al guardar una receta de "Rosa Prueba Quispe", DNI 45678912, con PIN 7391 y clave del PSE → ninguno de esos textos aparece en registros, mensajes de error, métricas, avisos ni nombres de archivo | 0.2 |
| M-14 Datos en registros y errores | Enviar un texto larguísimo, un tipo de dato errado y una comilla en cada campo → el mensaje no muestra consultas, rutas del servidor ni datos de otra persona | 0.2 |
| M-15 Clasificación | Registrar un controlado con otro nombre, sin tilde, en minúsculas, con espacios dobles o como combinación de dos DCI → se reconoce por código y por DCI, y se bloquea `pendiente QF` | 0.2 |
| M-15 Clasificación | Producto sin condición de venta, que entra por importación o por una versión anterior → no se vende | 0.2 |
| M-15 Clasificación | Cambiar un producto de "con receta" a "sin receta" en la botica, y convertir en controlado uno con 40 unidades en saldo → lo primero se bloquea; lo segundo impide la venta desde su vigencia **(P-01)** | 0.2 |
| M-15 Equivalentes | 500 mg y 0.5 g; 250 mg/5 ml y 50 mg/ml; tableta y tableta de liberación prolongada → iguales los dos primeros pares, distinto el tercero `pendiente QF` | 0.2 |
| M-16 Expedientes | Producto sospechoso conocido el viernes 26/02/2027 a las 16:00 → vence el domingo 28/02/2027 a las 16:00; no se corre al lunes | 0.2 |
| M-16 Expedientes | SRA conocida el 26/02/2027 a las 20:30 de Lima (ya es 27 en UTC) → grave: 05/03/2027. Leve conocida el 31/01/2027 → 02/03/2027 | 0.2 |
| M-16 Expedientes | Cambiar una SRA de leve a grave al día 10; escribir una fecha de conocimiento futura; cerrar sin constancia → plazo recalculado y vencido a la vista; bloqueo en las otras dos | 0.2 |
| M-16 Plazos en días hábiles | 7 días hábiles desde el lunes 22/03/2027, con Semana Santa el 25 y 26 → 02/04/2027. Desde el viernes 23/07/2027, con feriados el 28 y 29 → 05/08/2027 | 0.2 |
| M-16 Plazos en días hábiles | Agregar un feriado con un plazo en curso; pedir un plazo en un año sin feriados cargados → recálculo con registro; aviso, no un cálculo silencioso | 0.2 |
| M-17 Importación | XLSX con entidad externa que lee `/etc/passwd`, entidades anidadas, 1 MB que se expande a 2 GB y ruta `../../` dentro del archivo → rechazo sin leer, sin colgarse y sin escribir fuera | 0.2 |
| M-17 Importación | Celdas con número de serie de fecha 46387, "31/12/2026", "12-26", "13/2026" y "03/04/2027" → 31/12/2026 en las dos primeras; las ambiguas se listan, no se adivinan **(P-09)** | 0.2 |
| M-17 Importación | Precios "12,50", "1.234,50", "S/ 12.50", "12.505" y -3; código de barras convertido en 7.75E+12; código "00123456" sin sus ceros → interpretación exacta o fila observada; ningún valor cambiado en silencio | 0.2 |
| M-17 Importación | Importar dos veces el mismo archivo, con dos filas repetidas, y matar el proceso en la fila 3,000 de 5,000 → existencias no duplicadas y estado final completo o vacío | 0.2 |
| M-17 Importación | Existencias sin lote, controlados y productos sin condición de venta mezclados con filas correctas → se cargan solo las correctas y el informe suma el total de filas | 0.2 |
| M-17 Catálogo DIGEMID | Renovar con un archivo de 0 filas, truncado a la mitad o con columnas cambiadas de lugar → se conserva el anterior y su fecha | 0.2 |
| M-18 Archivo de precios | Productos sin código, con precio 0, con 12.505, sin existencias, y con saldo solo en una partida vencida o inmovilizada → los errores se señalan; el criterio de "con existencias" queda escrito en la spec **(P-10)** | 0.2 |
| M-18 Archivo de precios | Caja de 30 a S/ 10.00 y unidad que no se vende suelta → el unitario no se inventa como 0.3333 ni se redondea sin una regla escrita **(P-10)** | 0.2 |
| M-18 Archivo de precios | Dos productos con el mismo código, nombre con coma, comilla, salto de línea y `ñ`, y un cambio de precio mientras se genera → mismas columnas en todas las filas y una sola foto de los precios | 0.2 |
| M-19 Consulta del cliente | Sumar 1 al número del enlace, probar 1,000 enlaces por minuto y combinar serie y total adivinados → no se obtiene ningún comprobante; se frena el intento | 0.2 |
| M-19 Consulta del cliente | Abrir un enlace válido → solo ese comprobante: sin receta, costo ni otras compras; los buscadores no lo indexan | 0.2 |
| M-20 Exportación | Producto llamado `=HYPERLINK("http://x","ver")`, `+51 999`, `@SUM(A1)`, `-2+3`, o que empieza con tabulación o retorno → al abrir en Excel es texto; los números negativos legítimos siguen siendo números | 0.2 |
| M-20 Exportación | El contador exporta ventas con receta → sin paciente, prescriptor ni otro dato de la receta; la exportación queda en la bitácora | 0.2 |
| M-20 Exportación | Exportar el mes con ventas a las 23:59 del 31 y 00:00 del 1, notas de crédito y 5,000 filas → el total coincide al céntimo con los comprobantes del periodo | 0.2 |
| M-20 Entrega y eliminación | Eliminar una empresa con un puesto que aún tiene envíos pendientes, y restaurar luego un respaldo anterior → no se borra lo que la ley obliga a conservar y lo eliminado no reaparece | 0.2 |
| M-21 Rastreo y alertas | Alerta del lote "L-0123" con existencias guardadas como "L0123", "l 0123" y "LO123" → muestra las coincidencias dudosas para decidir; no responde "sin existencias" | 0.2 |
| M-21 Rastreo y alertas | Alerta con un puesto sin enviar ventas desde hace 5 horas → el resultado dice que está incompleto y nombra al puesto | 0.2 |
| M-24 Actualización | Actualizar con 30 operaciones pendientes, cortar la luz a mitad y volver a la versión anterior → las 30 llegan una sola vez y el puesto vende | 0.2 |
