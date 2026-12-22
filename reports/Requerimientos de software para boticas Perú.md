# Qué debe hacer un software para boticas en el Perú

*Requerimientos funcionales, reglas y alcance. Corte: 22 de diciembre de 2026. Montos en soles con la UIT 2026 de S/ 5,500 ([DS 301-2025-EF](https://www.gob.pe/institucion/mef/normas-legales/7540449-301-2025-ef)).*

## 1. Resumen

Tu software debe cumplir dos trabajos: ser una caja rápida que vende por caja, blíster o unidad, y ser un asistente que impide las ventas que la ley prohíbe y guarda las pruebas para la inspección. El primer trabajo ya lo venden varios competidores: tres especialistas peruanos publican planes con comprobantes SUNAT de entre S/ 69 y S/ 100 al mes ([Sysfarma](https://sysfarma.pe/), [FarmaTec](https://farmatec.org/), [MEDEX](https://www.medex.website/)). El segundo casi nadie lo anuncia completo, en lo que encontré, y ahí está tu espacio.

Lo que más cambia el producto:

1. **El técnico no puede atender recetas.** El reglamento le impide dispensar productos con receta y ofrecer alternativas; el texto se renovó en agosto de 2025 sin levantar esa prohibición ([DS 015-2025-SA](https://busquedas.elperuano.pe/dispositivo/NL/2429720-3)). Toda venta con receta necesita la aprobación de un químico farmacéutico (QF) dentro del sistema.
2. **Cada pastilla suelta necesita lote y vencimiento.** La botica está obligada a vender por unidad cuando corresponde y a rotular lo que entrega ([DS 020-2024-SA, art. 48](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1)). Si el lote no se registra al recibir la compra, no hay forma de cumplir después.
3. **Los controlados siguen reglas distintas según su lista.** Hay recetas que vencen a los 3 días, archivo de 2 años y balance trimestral ([DS 023-2001-SA](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa)). Nunca van por delivery.
4. **Hay que informar precios a la autoridad cada mes y muchos no lo hacen.** El cumplimiento nacional fue de 62.76% en diciembre de 2025 ([DIGEMID, visto en extracto](https://www.digemid.minsa.gob.pe/Archivos/PortalWeb/Informativo/Acceso/Snippf/IndicadoresPrecios/IR_2025_12.pdf)).
5. **Saber qué compra cada cliente es un dato de salud.** Guardarlo exige consentimiento escrito ([Ley 29733, art. 13.6](https://cdn.www.gob.pe/uploads/document/file/272360/Ley%20N%C2%BA%2029733.pdf.pdf)). La venta anónima debe ser la opción normal.
6. **Está prohibido premiar al personal por empujar marcas frente a genéricos** ([Ley 32033](https://www.gob.pe/institucion/minsa/normas-legales/7991662-32033)). Eso limita comisiones y promociones.
7. **Las reglas cambian seguido.** Al menos seis normas modificaron el mostrador entre mayo de 2024 y octubre de 2025, desde la [Ley 32033](https://www.gob.pe/institucion/minsa/normas-legales/7991662-32033) hasta la [RM 734-2025](https://www.gob.pe/institucion/minsa/normas-legales/7352151-734-2025-minsa). Cada regla debe tener fecha de vigencia.

**Mi recomendación.** Empieza con la botica independiente de un solo local. La primera versión debe cubrir venta, lotes, recetas con validación del QF, controlados, comprobantes, precios a DIGEMID, temperatura, libro de ocurrencias y un paquete listo para la inspección. Deja para después delivery, varios locales, fidelización y servicios. Antes de construir, haz dos consultas por escrito (libro electrónico de controlados y formato vigente del reporte de precios) y entrevista a 5 o 10 dueños de botica.

El catálogo tiene **139 requerimientos en 23 módulos**: 87 imprescindibles, 44 importantes y 8 deseables. Los mismos sirven para una farmacia, porque la norma le exige lo mismo que a una botica ([DS 014-2011-SA, art. 4](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa)).

### Cómo leer este documento

- **Imprescindible**: sin esto la botica incumple una regla de uso diario o no puede operar. **Importante**: evita pérdidas o multas menos frecuentes, o te iguala con la competencia. **Deseable**: te diferencia y puede esperar.
- **Etapa**: 1, 2 o 3, según el plan de la sección 8.
- **[por confirmar]**: se apoya en un dato que no se leyó en el texto de la norma ni en una nota oficial de la entidad, o cuya aplicación actual no está clara. No lo tomes como hecho cerrado.
- **Criterio propio**: propuesta mía, sin norma ni estudio que la exija.
- Los datos de mercado y de otros productos salen de extractos de buscador, y casi todas las tesis citadas miden una sola botica, sin grupo de control. Sirven para orientar, no para prometer resultados.

| Término | Qué significa |
|---|---|
| **QF, DT** | Químico farmacéutico. El DT es el director técnico: el QF responsable de la botica ante la autoridad |
| **DIGEMID, DIRIS, DIRESA** | Autoridad nacional de medicamentos; autoridad de salud en Lima; autoridad de salud en regiones |
| **REF** | Reglamento de Establecimientos Farmacéuticos (DS 014-2011-SA y sus cambios). Es la norma principal de la botica |
| **BPOF, Manual** | Buenas Prácticas de Oficina Farmacéutica. El Manual (RM 554-2022, cambiado por la RM 810-2024) es la base de la inspección |
| **DCI** | Denominación Común Internacional: el nombre del principio activo, como paracetamol. Un genérico en DCI se vende con ese nombre |
| **FEFO** | Lo que vence primero sale primero (siglas en inglés) |
| **Kardex** | Historial de entradas, salidas y saldo de un producto |
| **Prescriptor** | La persona que firma la receta |
| **Droguería** | Distribuidor mayorista de medicamentos: el proveedor de la botica |
| **Controlado** | Estupefaciente, psicotrópico u otro producto fiscalizado, agrupado en listas (II A, IV B, etc.) |
| **Receta especial, receta retenida** | La especial es numerada y vence a los 3 días. La retenida es una receta común que la botica guarda |
| **Libro visado** | Libro físico de controlados con hojas selladas por la autoridad de salud |
| **SNIPPF, Observatorio** | Sistema de DIGEMID donde la botica informa sus precios y el público los compara |
| **SRA** | Sospecha de reacción adversa: un daño que pudo causar un medicamento |
| **POE** | Procedimiento operativo estándar: el paso a paso escrito de cada tarea |
| **Desmedro** | Mercadería que se volvió inservible, como un vencido. SUNAT la acepta como gasto si se sustenta |
| **Nuevo RUS, RER, MYPE Tributario, General** | Los cuatro regímenes de impuestos. De ellos depende qué comprobantes emite la botica |
| **SIRE** | Sistema de SUNAT donde se lleva el registro de ventas y compras |
| **UIT** | Unidad Impositiva Tributaria: la medida con que se calculan multas y topes |

## 2. Usuarios y roles

Una persona puede tener varios roles, por ejemplo dueño y QF, pero cada acción queda registrada con su nombre. Un gremio habla de 100,000 empleos en unas 24,000 boticas independientes ([RPP](https://rpp.pe/peru/actualidad/gremio-de-boticas-y-farmacias-advierte-importantes-perdidas-por-proyecto-de-ley-de-medicamentos-genericos-noticia-1551433)), es decir, cerca de 4 personas por local.

| Rol | Qué hace en el sistema | Qué no puede hacer | Base |
|---|---|---|---|
| **Propietario o administrador** | Configura la botica, aprueba precios, descuentos y ajustes, ve caja y márgenes | Validar recetas u ofrecer alternativas si no es QF. Premiar marcas frente a genéricos en DCI. Responde junto con el DT por faltantes o sobrantes de controlados | [Ley 29459, art. 46](https://www.gob.pe/institucion/minsa/normas-legales/7991662-32033); [DS 023-2001-SA, arts. 41 y 42](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) |
| **QF director técnico** | Valida recetas, ofrece alternativas, lleva los libros, firma balances, notifica reacciones adversas, supervisa y capacita. Hay uno solo por local | Ausentarse sin registrarlo en el libro de ocurrencias. Recibir beneficios de laboratorios por favorecer marcas | [REF, arts. 11, 41 y 42](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa); [Ley 29459, art. 46](https://www.gob.pe/institucion/minsa/normas-legales/7991662-32033) |
| **QF asistente** | Valida recetas y ofrece alternativas junto al DT o en su ausencia | Empezar antes de que la botica comunique su ingreso a la autoridad | [REF, art. 16](https://busquedas.elperuano.pe/dispositivo/NL/1918578-1); [REF, art. 41](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) |
| **Técnico en farmacia** | Vende productos sin receta, prepara el pedido para el QF, recibe mercadería y cuenta inventario | Dispensar con receta u ofrecer alternativas al medicamento recetado. Trabajar sin título o certificado de estudios | [REF, art. 43](https://busquedas.elperuano.pe/dispositivo/NL/2429720-3) |
| **Cajero** | Cobra, emite comprobantes, abre y cierra su caja | Dispensar u ofrecer alternativas. Anular ventas o cambiar precios sin permiso (criterio propio) | [REF, Anexo 01, infracción 31](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) |
| **Almacén** | Registra recepción, lote y vencimiento, prepara bajas, canjes y traslados | Devolver productos al inventario sin verificación del QF. Ajustar controlados sin documento | [Manual 7.5.1.28 a 7.5.1.31](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa); [DS 023-2001-SA, arts. 41 a 43](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) |
| **Contador** | Consulta y exporta ventas, compras, inventario y bajas. Refrenda el inventario físico | Ver recetas o historial de clientes (criterio propio, por ser datos sensibles) | [Reglamento de la Ley de Renta, art. 35](https://www.sunat.gob.pe/legislacion/renta/regla/cap9.pdf); [DS 016-2024-JUS, arts. 46 a 48](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1) |

## 3. Reglas que el sistema debe hacer cumplir

El sistema responde de tres maneras. **Bloqueo**: la acción no se puede completar. **Validación del QF**: la acción espera su aprobación. **Aviso**: el usuario puede seguir, pero queda registro.

Las multas son para la botica, salvo que se indique otra cosa. "Inf." es el número de infracción en el Anexo 01 del REF. Esa numeración viene de una consolidación propia de varios decretos: haz que un abogado la revise antes de mostrarla a tus clientes. El Manual clasifica sus ítems en críticos, mayores y menores, con multas de 2, 1 y 0.5 UIT ([inf. 17](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa)).

| Situación | Respuesta | Norma | Multa en UIT y soles | RF |
|---|---|---|---|---|
| Producto vencido o lote observado | **Bloqueo** | [REF, arts. 29 y 46](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) | [Inf. 28](https://busquedas.elperuano.pe/dispositivo/NL/744283-2): 3 UIT (S/ 16,500) o cierre | RF-041, RF-042 |
| El cliente no presenta la receta de un producto que la exige | **Bloqueo** | [Ley 29459, art. 33](https://www.gob.pe/institucion/congreso-de-la-republica/normas-legales/2813441-29459); [REF, art. 45](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) | [Inf. 35](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa): 1 UIT (S/ 5,500) | RF-060 |
| Receta común vencida según la fecha del prescriptor | **Bloqueo** | [REF, art. 58](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) | Al DT: [0.1 UIT](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) (S/ 550) | RF-060 |
| Receta especial con más de 3 días | **Bloqueo** | [DS 023-2001-SA, art. 23](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) | [Art. 65](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa): de 5% de una UIT a 50 UIT (S/ 275 a S/ 275,000) | RF-068 |
| Controlado por delivery, teléfono o web | **Bloqueo** | [REF, art. 28](https://busquedas.elperuano.pe/dispositivo/NL/744283-2) | [Inf. 15](https://busquedas.elperuano.pe/dispositivo/NL/744283-2): 2 UIT (S/ 11,000) o cierre temporal | RF-119 |
| Ajuste de controlados sin documento | **Bloqueo** | [DS 023-2001-SA, arts. 41 a 43](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) | [Art. 65](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa): S/ 275 a S/ 275,000 | RF-071 |
| Venta por unidad sin rótulo | **Bloqueo** | [REF, art. 48](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1) | [Inf. 27](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa): 0.5 UIT (S/ 2,750) | RF-054 |
| Recepción sin lote o vencimiento | **Bloqueo** | [Manual 7.5.1.5](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa), ítem mayor | [Inf. 17](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa): 1 UIT (S/ 5,500) | RF-026 |
| Proveedor sin autorización sanitaria | **Bloqueo** | [REF, art. 44](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) | [Inf. 32](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa): 2 UIT (S/ 11,000) o cierre | RF-034 |
| Muestras médicas en el inventario | **Bloqueo** | [REF, art. 44](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) | [Inf. 33](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa): 1 UIT (S/ 5,500) | RF-023 |
| Producto de rubro prohibido | **Bloqueo** | [RM 734-2025](https://www.gob.pe/institucion/minsa/normas-legales/7352151-734-2025-minsa) | [Inf. 20](https://www.gob.pe/institucion/minsa/normas-legales/6124383-020-2024-sa): 1 UIT (S/ 5,500) | RF-023 |
| Borrar o pisar un registro | **Bloqueo** | [Manual 7.3.6](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa) | [Inf. 17](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa): 0.5 a 2 UIT según gravedad (S/ 2,750 a S/ 11,000) | RF-012 |
| Canje de envases, rifa, sorteo o premio | **Bloqueo** | [REF, art. 55](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1) | [Inf. 41](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa): 1 UIT (S/ 5,500) | RF-058 |
| Comisión por marca o laboratorio | **Bloqueo** | [Ley 29459, art. 46, incisos 8 y 9](https://www.gob.pe/institucion/minsa/normas-legales/7991662-32033) | Según el Código de Protección al Consumidor; monto no confirmado | RF-097 |
| Boleta de más de S/ 700 sin nombre y documento | **Bloqueo** | [Reglamento de Comprobantes, art. 8, num. 3.10](https://www.sunat.gob.pe/legislacion/comprob/regla/capituloIII.pdf) | No investigada | RF-082 |
| Redondeo en contra del cliente en efectivo | **Bloqueo** | [Ley 29571, art. 44, según Indecopi](https://cdn.www.gob.pe/uploads/document/file/1694248/4_Redondeo%20de%20precios.pdf.pdf) | Monto no confirmado | RF-077 |
| Publicidad a quien no la aceptó | **Bloqueo** | [Ley 32323](https://elperuano.pe/noticia/273332-protege-tus-datos-ley-no-32323-prohibe-publicidad-sin-tu-consentimiento-expreso) **[por confirmar]** | Hasta 450 UIT (S/ 2,475,000) | RF-113 |
| Delivery o venta web sin aviso a la autoridad | **Bloqueo** del módulo | [REF, art. 28](https://busquedas.elperuano.pe/dispositivo/NL/744283-2) | [Inf. 16](https://busquedas.elperuano.pe/dispositivo/NL/744283-2): 2 UIT (S/ 11,000) | RF-118 |
| Entrega de un producto con receta | **Validación del QF** | [REF, art. 43](https://busquedas.elperuano.pe/dispositivo/NL/2429720-3) | [Inf. 31](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa): 1 UIT (S/ 5,500) | RF-061 |
| Ofrecer alternativas y sus precios | **Validación del QF** | [REF, art. 49](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1) | [Inf. 76](https://www.gob.pe/institucion/minsa/normas-legales/6124383-020-2024-sa): 1 UIT (S/ 5,500) si no se ofrecen todas | RF-062 |
| Receta de controlado | **Validación del QF** con firma, sello y folio | [DS 023-2001-SA, art. 30](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) | [Art. 65](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa): S/ 275 a S/ 275,000 | RF-067 |
| Producto devuelto que quiere volver al inventario | **Validación del QF** | [Manual 7.5.1.28 a 7.5.1.31](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) | [Inf. 17](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa): 0.5 a 2 UIT según gravedad | RF-057 |
| No hay QF en turno | **Aviso** al dueño y bloqueo de ventas con receta | [REF, arts. 11 y 41](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) | [Inf. 2](https://busquedas.elperuano.pe/dispositivo/NL/1918578-1): 1.5 UIT (S/ 8,250) | RF-009, RF-010 |
| Temperatura fuera de rango o sin registrar | **Aviso** | [Manual 7.5.1.14](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa), ítem crítico | [Inf. 17](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa): 2 UIT (S/ 11,000) | RF-101, RF-102 |
| Lote próximo a vencer | **Aviso** | [Manual 7.5.1.19](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) | [Inf. 17](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa): 0.5 a 2 UIT según gravedad | RF-040 |
| Precio nuevo o cambiado sin informar | **Aviso** | [REF, art. 30](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1) | [Inf. 66](https://www.gob.pe/institucion/minsa/normas-legales/6124383-020-2024-sa): 0.5 UIT (S/ 2,750) | RF-095 |
| Genérico esencial sin existencias | **Aviso** | [REF, art. 32-A](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1); no alcanza a microempresas | [Inf. 72](https://www.gob.pe/institucion/minsa/normas-legales/6124383-020-2024-sa): amonestación, luego 1 y 2 UIT (S/ 5,500 y S/ 11,000) | RF-100 |
| Producto de empresa vinculada a la botica | **Aviso** al cliente | [REF, art. 32-B](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1) | [Inf. 74 y 75](https://www.gob.pe/institucion/minsa/normas-legales/6124383-020-2024-sa): 0.5 UIT (S/ 2,750) | RF-024 |
| Pago a proveedor en efectivo desde S/ 2,000 | **Aviso** | [Ley 28194, art. 4](https://emprender.sunat.gob.pe/comprobantes-libros/comprobantes-pago/bancarizacion) **[por confirmar]** | Se pierde el gasto y el crédito fiscal | RF-035 |

La diferencia entre bloqueo y aviso es una decisión mía de producto: las normas dicen qué está prohibido, no cómo debe reaccionar un software. Valídala con un QF.

## 4. Requerimientos funcionales por módulo

Cada fila completa la frase del encabezado: "El sistema debe...".

### 4.1 Configuración y perfil de la botica

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-001 | Guardar los datos declarados a la autoridad (nombre comercial, razón social, representante legal, dirección, horarios, autorización sanitaria, certificado BPOF) y avisar, si alguien cambia uno, que ese cambio se comunica antes de aplicarlo | Imprescindible | 1 | Norma: [REF, art. 22](https://busquedas.elperuano.pe/dispositivo/NL/1918578-1) y [art. 32](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa). No comunicar cambios: 0.5 UIT (S/ 2,750) |
| RF-002 | Preguntar el régimen tributario (Nuevo RUS, RER, MYPE Tributario o General) y permitir solo los comprobantes de ese régimen | Imprescindible | 1 | Norma: RER, MYPE Tributario y General emiten electrónicamente ([RS 75-2026](https://www.sunat.gob.pe/legislacion/superin/2026/000075-2026.pdf)). El Nuevo RUS no emite factura ([fuente secundaria](https://getaluvi.com/guias/nuevo-rus-facturacion-electronica/)) **[por confirmar]** |
| RF-003 | Aplicar cada regla, tasa, plazo, lista y valor de la UIT según su fecha de vigencia, sin alterar lo ya registrado | Imprescindible | 1 | Norma: cambios recientes como [DS 015-2025-SA](https://busquedas.elperuano.pe/dispositivo/NL/2429720-3) y [RM 734-2025](https://www.gob.pe/institucion/minsa/normas-legales/7352151-734-2025-minsa), y la baja de comprobantes que cambia el 1/1/2027 ([RS 48-2026](https://www.sunat.gob.pe/legislacion/superin/2026/000048-2026.pdf)) |
| RF-004 | Importar desde Excel productos, precios, proveedores y existencias con lote y vencimiento, y listar las filas incompletas | Imprescindible | 1 | Competencia: un vendedor advierte que el error frecuente es cargar el inventario sin lotes ni vencimientos ([Impulsa Studio](https://impulsastudio.pe/blog/software-para-farmacias)) |
| RF-005 | Encender o apagar módulos según lo que hace la botica (controlados, cadena de frío, delivery, servicios) y no pedir los datos de lo apagado | Importante | 1 | Negocio: en una botica de Piura, 60% del personal (10 encuestados) no había usado herramientas informáticas ([tesis](https://repositorio.uladech.edu.pe/handle/20.500.13032/34899)) |
| RF-006 | Mostrar una agenda con las obligaciones de la sección 5, los documentos por vencer y las calibraciones de equipos, con responsable, aviso y constancia | Importante | 2 | Norma: plazos de los [arts. 16](https://busquedas.elperuano.pe/dispositivo/NL/1918578-1) y [23 del REF](https://busquedas.elperuano.pe/dispositivo/NL/2407910-1); termohigrómetros calibrados, [Manual 7.4.14](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa) |

### 4.2 Usuarios, permisos y auditoría

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-007 | Dar a cada trabajador un usuario propio, con uno o más roles, y permitir desactivarlo de inmediato cuando deja la botica | Imprescindible | 1 | Norma: [DS 016-2024-JUS, arts. 46 a 48](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1) |
| RF-008 | Separar los permisos de vender, anular, descontar (con tope), cambiar precios, ajustar existencias, ver costos y consultar recetas | Imprescindible | 1 | Negocio: el dueño decide y el personal opera. Criterio propio |
| RF-009 | Registrar ingreso, salida, ausencia y reemplazo del DT y del QF asistente, y mostrar quién es el QF responsable en cada momento | Imprescindible | 1 | Norma: [REF, arts. 11 y 41](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa). Sin DT ni asistente presente: 1.5 UIT (S/ 8,250) |
| RF-010 | Impedir el cierre de ventas con receta si no hay un QF en turno, y avisar al propietario | Imprescindible | 1 | Norma: [REF, art. 43](https://busquedas.elperuano.pe/dispositivo/NL/2429720-3). Negocio: en un estudio en La Victoria (2018-2019), 80.3% de las dispensaciones por técnicos fue sin supervisión del QF ([tesis](https://repositorio.uwiener.edu.pe/server/api/core/bitstreams/f349f06a-4674-419c-b2cc-4b21779a4f3c/content)) |
| RF-011 | Pedir título o certificado de estudios antes de asignar los roles de QF o técnico | Importante | 1 | Norma: [REF, art. 43](https://busquedas.elperuano.pe/dispositivo/NL/2429720-3). Técnico sin documento: 0.5 UIT (S/ 2,750) |
| RF-012 | Conservar en toda corrección el dato original, el nuevo, el usuario, la fecha y el motivo, sin permitir borrar registros | Imprescindible | 1 | Norma: [Manual 7.3.6](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa) |
| RF-013 | Guardar por al menos dos años quién ingresó y quién vio, cambió, eliminó, importó o exportó datos personales | Imprescindible | 1 | Norma: [DS 016-2024-JUS, arts. 46 a 48](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1). Las recetas ya contienen datos de salud |

### 4.3 Catálogo de productos

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-014 | Registrar por producto: nombre, DCI, concentración, forma farmacéutica, presentación, laboratorio, registro sanitario, código DIGEMID y código de barras | Imprescindible | 1 | Norma: [Manual 7.5.1.5](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa); [REF, art. 30.5](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1). Deja opcional el código de producto SUNAT: su obligación desde 2027 no está confirmada |
| RF-015 | Exigir la condición de venta (receta especial, con receta, sin receta solo en botica, sin receta en comercios) y no vender un producto que no la tenga | Imprescindible | 1 | Norma: [Ley 29459, art. 33](https://www.gob.pe/institucion/congreso-de-la-republica/normas-legales/2813441-29459); [REF, art. 45](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) |
| RF-016 | Marcar la lista de cada producto controlado (II A, II B, III A, III B, III C, IV A, IV B o VI) y aplicar las reglas de esa lista | Imprescindible | 1 | Norma: [DS 023-2001-SA, arts. 23 y 27](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa). Un proyecto de 2026 cambiaría las listas IV B y VI ([RM 831-2026](https://www.gob.pe/institucion/minsa/normas-legales/8615141-831-2026-minsa)) |
| RF-017 | Traer cargado el catálogo de productos de DIGEMID, mostrar la fecha de su última actualización y permitir renovarlo | Imprescindible | 1 | Norma: su código es necesario para informar precios ([RM 341-2011](https://www.gob.pe/institucion/minsa/normas-legales/243759-341-2011-minsa)). La página del [catálogo](http://observatorio.digemid.minsa.gob.pe/Precios/ProcesoL/Catalogo/CatalogoProductos.aspx) mostraba fecha de marzo de 2021 **[por confirmar]** |
| RF-018 | Encontrar un producto por nombre comercial, DCI, laboratorio o código de barras, aunque el nombre esté incompleto | Imprescindible | 1 | Competencia: búsqueda por principio activo en [AVII](https://sistemaparaboticas.pe/regiones/lima/) y [Kaypi](https://kaypi.pe/farmacias-boticas) |
| RF-019 | Agrupar los productos con igual DCI, concentración y forma farmacéutica, e identificar cuáles son genéricos en DCI | Imprescindible | 1 | Norma: [REF, art. 49](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1) |
| RF-020 | Manejar caja, blíster y unidad de un mismo producto, con su equivalencia y su propio precio | Imprescindible | 1 | Norma: [REF, art. 48](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1). Competencia: [FarmaTec](https://farmatec.org/), [AVII](https://sistemaparaboticas.pe/regiones/lima/) |
| RF-021 | Registrar el rango de conservación de cada producto y marcar los que necesitan cadena de frío (2 a 8 °C) | Imprescindible | 1 | Norma: [Manual 7.5.1.14](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa) y [7.5.1.21](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) |
| RF-022 | Definir por producto si paga IGV, con el documento que lo sustenta y su fecha de vigencia | Imprescindible | 1 | Norma: ciertos medicamentos para cáncer, VIH y diabetes no pagan IGV ([Ley del IGV, art. 2, inc. p](https://www.sunat.gob.pe/legislacion/igv/ley/capitul1.pdf)). Lista vigente **[por confirmar]**: no cargues una por defecto |
| RF-023 | Rechazar el registro de muestras médicas y de productos de rubros prohibidos, como cigarros, ferretería, medicamentos veterinarios y la mayoría de alimentos | Imprescindible | 1 | Norma: [RM 734-2025](https://www.gob.pe/institucion/minsa/normas-legales/7352151-734-2025-minsa) y [REF, art. 44](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa). Multa de 1 UIT (S/ 5,500). Sí se permiten agua, bebidas con electrolitos y alimentos para regímenes especiales |
| RF-024 | Marcar los productos hechos o distribuidos por una empresa vinculada a la botica, avisarlo durante la venta y generar la lista para publicarla | Importante | 2 | Norma: [REF, art. 32-B](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1). Multa de 0.5 UIT (S/ 2,750). Pesa más en cadenas |

### 4.4 Compras y recepción

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-025 | Comparar lo recibido con el documento del proveedor y registrar producto, presentación, lote, vencimiento, registro sanitario, cantidad y condiciones de almacenamiento, incluida la verificación de cadena de frío | Imprescindible | 1 | Norma: [Manual 7.5.1.5 y 7.5.1.8](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa) |
| RF-026 | No sumar al inventario mercadería sin lote y vencimiento, ni aceptar lotes ya vencidos | Imprescindible | 1 | Norma: [Manual 7.5.1.5 y 7.5.1.17](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa). Ítem mayor: 1 UIT (S/ 5,500) |
| RF-027 | Registrar problemas de embalaje, envase y sellos, y decidir si el producto se acepta, se rechaza o queda inmovilizado | Imprescindible | 1 | Norma: [Manual 7.5.1.6 y 7.5.1.7](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa) |
| RF-028 | Abrir un expediente ante un producto presuntamente falsificado, vencido, deteriorado o alterado, inmovilizarlo y contar las 48 horas para avisar a la autoridad | Imprescindible | 1 | Norma: [REF, art. 47](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) |
| RF-029 | Ingresar compras por caja, blíster o unidad, con sus bonificaciones, y calcular el costo unitario real | Imprescindible | 1 | Negocio: el catálogo de una droguería grande muestra bonificaciones y escalas ([Dimexa](https://dimexa.com.pe/contacta-dimexa/)). Competencia: [FarmaTec](https://farmatec.org/) |
| RF-030 | Leer la factura electrónica del proveedor y precargar producto, cantidad, costo, lote y vencimiento para que una persona los confirme | Importante | 2 | Norma: la droguería debe consignar el lote en su comprobante ([REF, art. 26](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa)). Competencia: [FarmaTec](https://farmatec.org/blog/comparativa-software-farmaceutico-peru-sysfarma-farmasystem-neopharm-farmatec/) |
| RF-031 | Registrar lo que los clientes pidieron y no había, con cantidad y fecha | Importante | 2 | Negocio: en una boticaria de Trujillo se perdieron 635 de 3,104 ventas (20.5%) por falta de existencias ([tesis, datos 2020](https://repositorio.upn.edu.pe/backend/api/core/bitstreams/6ecc14a9-bc34-4e60-acff-2565e7f5bd59/content)) |
| RF-032 | Sugerir qué comprar y cuánto según ventas, existencias y mínimos, y convertirlo en una orden de compra | Importante | 2 | Competencia: [Trier](https://www.triersistemas.com.br/) y [Linx](https://mkt.linx.com.br/linx-big-farma-para-farmacias), en Brasil |
| RF-033 | Comparar entre droguerías el costo final de un producto, con bonificaciones, escalas y pedido mínimo | Deseable | 3 | Competencia: [MEDEX](https://www.medex.website/). No se halló conexión pública con droguerías: parte de listas en Excel |

### 4.5 Proveedores y canjes

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-034 | Registrar el RUC y la autorización sanitaria de cada proveedor, y bloquear la recepción de medicamentos si falta | Imprescindible | 1 | Norma: [REF, art. 44](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa). Multa de 2 UIT (S/ 11,000) o cierre |
| RF-035 | Llevar las facturas por pagar y avisar antes de registrar en efectivo el pago de una factura de S/ 2,000 o US$ 500 a más | Importante | 2 | Norma: [Ley 28194, art. 4](https://emprender.sunat.gob.pe/comprobantes-libros/comprobantes-pago/bancarizacion) **[por confirmar]** |
| RF-036 | Guardar la política de canje de cada proveedor y avisar, por lote, la fecha límite para pedir el cambio | Importante | 2 | Negocio: el canje depende de cada proveedor ([gremio](https://www.redge.org.pe/sites/default/files/AFABID%20presentacion.pdf)). Dimexa publicaba lista mensual con condiciones ([documento de 2024](https://www.studocu.com/pe/document/universidad-tecnologica-del-peru/logistica/dimexa-24/88859839)). No vi esta función anunciada |
| RF-037 | Seguir cada devolución o canje hasta recibir la reposición o la nota de crédito, y mostrar lo pendiente por proveedor | Importante | 2 | Competencia: devolución de vencidos al proveedor en [Marg ERP](https://margcompusoft.com/pharmacy-software.html), India |

### 4.6 Inventario, lotes y vencimientos

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-038 | Llevar existencias y kardex por producto y lote, con documento, usuario, fecha y saldo de cada movimiento | Imprescindible | 1 | Norma: [Manual 7.1.1.d y 7.5.1.17](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa) |
| RF-039 | Proponer en cada salida el lote que vence primero y pedir motivo si se elige otro | Imprescindible | 1 | Norma: [Manual 7.5.1.20](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) |
| RF-040 | Avisar los lotes próximos a vencer con los plazos que la botica elija, su cantidad y su costo en soles | Imprescindible | 1 | Norma: [Manual 7.5.1.19](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa), que no fija días. Un vendedor usa 90 y 60 ([INVY](https://www.invyperu.com/blog/inventario-botica-farmacia)). Negocio: en una botica los vencidos bajaron de 24.78% a 8.60% con un sistema ([tesis](https://alicia.concytec.gob.pe/vufind/Record/UCVV_de615e9e2ca4e2fd160b463760dc89c3)) |
| RF-041 | Retirar de la venta el lote vencido de forma automática y pasarlo a la zona de bajas | Imprescindible | 1 | Norma: [REF, art. 46](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa). Hasta 3 UIT (S/ 16,500) o cierre |
| RF-042 | Inmovilizar un lote observado para que nadie lo venda, traslade o ajuste hasta que un QF lo libere con motivo | Imprescindible | 1 | Norma: [REF, arts. 29 y 46](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) |
| RF-043 | Mostrar, a partir de un lote, el proveedor, la factura de compra y las ventas en que salió | Imprescindible | 1 | Norma: [Manual 7.1.1.d](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa). No poder verificar procedencia: [1 UIT](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) (S/ 5,500) |
| RF-044 | Permitir conteos totales o por sección sin cerrar la botica, comparar con el saldo y emitir el acta con sus responsables | Imprescindible | 1 | Norma: [Manual 7.5.1.18](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa), mínimo anual. Para SUNAT lo aprueba el representante legal ([Reglamento de Renta, art. 35](https://www.sunat.gob.pe/legislacion/renta/regla/cap9.pdf)) |
| RF-045 | Exigir motivo y autorización para todo ajuste de existencias | Imprescindible | 1 | Negocio: dos tesis hallaron exactitud de inventario de [50.24%](https://repositorio.ucv.edu.pe/bitstream/handle/20.500.12692/19661/Herrera_FJF.pdf?sequence=1&isAllowed=y) y [84.2%](https://repositorio.upn.edu.pe/handle/11537/1402/browse?type=subject&value=Almacenes) |
| RF-046 | Definir mínimos y máximos por producto y avisar antes de quedarse sin existencias | Importante | 1 | Negocio: lo propone una tesis en [Farmasalud, Trujillo](https://alicia.concytec.gob.pe/vufind/Record/UUPN_7035c9d13e2ead11247115ff90e88d6e) |
| RF-047 | Valorizar el inventario con un solo método por año (primero en entrar, primero en salir, o promedio) y no permitir cambiarlo a mitad de año | Importante | 2 | Norma: [Ley de Renta, art. 62](https://www.sunat.gob.pe/legislacion/renta/ley/capix.pdf) y [Reglamento, art. 35](https://www.sunat.gob.pe/legislacion/renta/regla/cap9.pdf). El registro en unidades obliga desde 500 UIT de ingresos (S/ 2,750,000) |

### 4.7 Bajas y destrucción

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-048 | Emitir el acta de baja con nombre, registro sanitario, laboratorio, lote, vencimiento, envases, unidades por envase, proveedor y número de guía o comprobante de compra | Imprescindible | 1 | Norma: [REF, art. 46](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) |
| RF-049 | Avisar antes de que pase un año sin destruir los vencidos, y registrar cada destrucción | Imprescindible | 1 | Norma: [REF, art. 31](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa). Multa de 0.5 UIT (S/ 2,750), [inf. 36](https://busquedas.elperuano.pe/dispositivo/NL/744283-2) |
| RF-050 | Separar los controlados vencidos de la destrucción común y preparar su relación para entregarlos a la autoridad | Imprescindible | 1 | Norma: [DS 024-2020-SA, art. 55](https://www.gob.pe/institucion/minsa/normas-legales/7992170-024-2020-sa). La botica los entrega, no los destruye |
| RF-051 | Preparar el expediente de SUNAT para deducir la pérdida: aviso con 2 días hábiles, informe con los datos exigidos y alerta cuando el año supera 10 UIT (S/ 55,000) y se necesita notario | Importante | 2 | Norma: [DS 086-2020-EF](https://busquedas.elperuano.pe/api/visor_html/1865658-2). Es un trámite aparte del sanitario |

### 4.8 Punto de venta y venta fraccionada

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-052 | Registrar una venta con lector de código de barras, búsqueda por nombre o lista de productos frecuentes | Imprescindible | 1 | Negocio: ticket promedio de S/ 6.50 a S/ 7 en antigripales y analgésicos ([Worldpanel, 2025](https://www.infobae.com/peru/2025/07/24/el-invierno-no-da-tregua-cuanto-gastan-los-peruanos-en-la-compra-de-analgesicos-y-antigripales-segun-worldpanel-by-numerator/)) |
| RF-053 | Vender por caja, blíster o unidad y descontar la cantidad exacta del lote que corresponde | Imprescindible | 1 | Norma: [REF, art. 48](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1) |
| RF-054 | Generar el rótulo de lo vendido por unidad (nombre y dirección de la botica, producto, laboratorio, concentración, vía, lote y vencimiento) y recordar que el corte del blíster con lote y vencimiento se vende al final | Imprescindible | 1 | Norma: [REF, art. 48](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1). Multa de 0.5 UIT (S/ 2,750) |
| RF-055 | Seguir vendiendo, cobrando y descontando inventario sin internet, y completar los envíos pendientes al volver la conexión | Imprescindible | 1 | Competencia: licencia local de [Sysfarma](https://sysfarma.pe/). No hay datos sobre cortes de internet en boticas: pregúntalo en las entrevistas |
| RF-056 | Dejar en espera la venta que necesita al QF y seguir atendiendo a otros clientes | Importante | 1 | Criterio propio: evita que RF-010 y RF-061 formen cola |
| RF-057 | Registrar devoluciones de clientes con su causa y mantener el producto inmovilizado hasta que un QF decida si vuelve al inventario | Imprescindible | 1 | Norma: [Manual 7.5.1.28 a 7.5.1.31](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) |
| RF-058 | Impedir promociones de canje de envases, rifa, sorteo o premio ligadas a medicamentos | Importante | 2 | Norma: [REF, art. 55](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1). Multa de 1 UIT (S/ 5,500). Entra cuando exista un módulo de promociones |

### 4.9 Receta y dispensación

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-059 | Registrar los datos mínimos de la receta: prescriptor y colegiatura, paciente y edad, DCI, concentración, forma, dosis, duración, vía, fecha y vigencia | Imprescindible | 1 | Norma: [REF, art. 56](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) |
| RF-060 | No cerrar la venta de un producto con receta si falta la receta o si pasó la vigencia que fijó el prescriptor | Imprescindible | 1 | Norma: [REF, arts. 45 y 58](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa). Multa de 1 UIT (S/ 5,500). Negocio: en 2016, 53.4% de quienes compraron antimicrobianos lo hizo sin receta ([ENSUSALUD](https://www.scielosp.org/article/rpmesp/2018.v35n3/400-408/)) |
| RF-061 | Pedir que un QF apruebe con su propia identidad cada producto con receta, y guardar nombre, fecha y hora | Imprescindible | 1 | Norma: [REF, art. 43](https://busquedas.elperuano.pe/dispositivo/NL/2429720-3). Multa de 1 UIT (S/ 5,500) |
| RF-062 | Mostrar al QF primero los genéricos en DCI equivalentes con sus precios y luego las demás opciones, registrar que informó al cliente y respetar la indicación de no sustituir | Imprescindible | 1 | Norma: [REF, art. 49](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1); [DS 015-2009-SA, art. 2](https://www.gob.pe/institucion/minsa/normas-legales/245999-015-2009-sa). El QF informa sin inducir la compra. No ofrecer todas las alternativas: 1 UIT (S/ 5,500) |
| RF-063 | Controlar las entregas parciales de una receta y generar la anotación para el dorso (cantidad entregada o alternativa dispensada) | Importante | 1 | Norma: [REF, art. 56](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa); [Manual 7.5.2.28](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) |
| RF-064 | Archivar la receta ligada a su venta, con plazo de 2 años para controlados y 1 año para la común | Imprescindible | 1 | Norma: [DS 023-2001-SA, arts. 30 y 36](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa). El año de la receta común viene del [DS 015-2009-SA](https://www.gob.pe/institucion/minsa/normas-legales/245999-015-2009-sa) **[por confirmar]** |
| RF-065 | Recibir y atender recetas electrónicas según el estándar del Minsa | Deseable | 3 | Norma: [RM 079-2022](https://www.gob.pe/institucion/minsa/normas-legales/2756447-079-2022-minsa) y [RM 053-2021](https://www.gob.pe/institucion/minsa/normas-legales/1488155-053-2021-minsa). El uso real en boticas privadas está **[por confirmar]** |
| RF-066 | Alertar al QF sobre interacciones, alergias y duplicidad, con una fuente clínica con licencia, dejando la decisión en sus manos | Deseable | 3 | Competencia: [PioneerRx](https://www.softwareadvice.com/retail/pioneerrx-profile/), Estados Unidos; ninguno de los productos peruanos revisados lo anuncia. Fuentes por cotizar: [Vidal](https://www.vademecum.es/productos-vademecum-vidal+vademecum+integrated-68) y [PLM](https://www.medicamentosplm.com/peru/Home/Medicamento/R/1) |

### 4.10 Medicamentos controlados

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-067 | Exigir, para las listas II A, III A, III B y III C, el número de receta especial, los datos del médico o cirujano-dentista, el diagnóstico, el documento del paciente, el folio y los datos y firma de quien recoge | Imprescindible | 1 | Norma: [DS 023-2001-SA, arts. 22, 23 y 30](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) |
| RF-068 | Rechazar la receta especial con más de 3 días desde su expedición | Imprescindible | 1 | Norma: [DS 023-2001-SA, art. 23](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) |
| RF-069 | Exigir y retener la receta en las listas II B, IV A, IV B y VI, con la cantidad en números y letras | Imprescindible | 1 | Norma: [DS 023-2001-SA, arts. 27 y 36](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa). La lista II B pide receta especial cuando supera ciertas dosis o combinaciones |
| RF-070 | Llevar el libro de controlados con asientos numerados (proveedor, cantidad, concentración, prescriptor, paciente, número y fecha de receta) y poder imprimirlo | Imprescindible | 1 | Norma: [REF, art. 38](https://busquedas.elperuano.pe/dispositivo/NL/1918578-1) admite registro electrónico en un "sistema computarizado calificado", término sin definir **[por confirmar]**. Mientras tanto, imprime para el libro visado |
| RF-071 | Comparar el conteo físico con el saldo del libro e impedir ajustes sin documento de sustento | Imprescindible | 1 | Norma: [DS 023-2001-SA, arts. 41 a 43](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa). Lo no sustentado se presume comercio ilícito |
| RF-072 | Generar el balance trimestral de las listas II A, III A, III B y III C, con la relación de recetas originales por adjuntar, y contar los 15 días calendario | Imprescindible | 1 | Norma: [DS 023-2001-SA, art. 50](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa). La lista IV B no entra, aunque sus recetas se retienen |
| RF-073 | Abrir un expediente con plazos ante receta falsa (48 horas) o ante robo, siniestro o merma, y descargar el libro solo con la autorización recibida | Importante | 1 | Norma: [DS 023-2001-SA, arts. 35 y 43](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) |
| RF-074 | Emitir el acta de entrega de controlados cuando cambia el DT, con existencias, saldo del libro y diferencias | Importante | 2 | Norma: [DS 023-2001-SA, art. 54](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) |

### 4.11 Caja y medios de pago

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-075 | Abrir y cerrar caja por turno y usuario, y comparar lo contado con lo esperado en cada medio de pago | Imprescindible | 1 | Competencia: cierre por turno en [NEOPharm](https://www.neopharmperu.com/) |
| RF-076 | Aceptar varios medios de pago en una venta y guardar el número de operación de Yape, Plin y tarjeta | Imprescindible | 1 | Negocio: en bodegas de Lima, 73.3% de las ventas se paga con billeteras ([Gestión, 2026](https://gestion.pe/economia/empresas/yape-y-plin-dominan-pagos-en-bodegas-de-lima-73-de-ventas-ya-se-realiza-con-billeteras-digitales-noticia/)). No hay dato de boticas |
| RF-077 | Redondear el total a favor del cliente solo en la parte pagada en efectivo, y registrar la diferencia para que la caja cuadre | Imprescindible | 1 | Norma: [Ley 29571, art. 44, según Indecopi](https://cdn.www.gob.pe/uploads/document/file/1694248/4_Redondeo%20de%20precios.pdf.pdf). S/ 2.69 se cobra S/ 2.60 |
| RF-078 | Registrar retiros de efectivo y gastos menores durante el turno, con responsable | Importante | 1 | Negocio: menos dinero en caja. Un gremio estimó más de 2,000 boticas extorsionadas en Lima Norte en 2024 ([La República](https://larepublica.pe/sociedad/2024/10/09/la-extorsion-el-cancer-que-golpea-a-empresarios-de-todos-los-rubros-paro-de-transportistas-paro-nacional-703692)) |
| RF-079 | Comparar los cobros digitales recibidos con las ventas y señalar cobros sin comprobante | Importante | 2 | Criterio propio: los pagos llegan al celular del dueño o del vendedor y son difíciles de controlar |

### 4.12 Comprobantes SUNAT

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-080 | Emitir boletas, facturas (con forma de pago y cuotas) y notas electrónicas, y entregarlas impresas o digitales | Imprescindible | 1 | Norma: [RS 75-2026](https://www.sunat.gob.pe/legislacion/superin/2026/000075-2026.pdf). Forma de pago en la factura: [RS 193-2020](https://www.sunat.gob.pe/legislacion/superin/2020/193-2020.pdf) **[por confirmar]** |
| RF-081 | Enviar los comprobantes el mismo día y mostrar los pendientes, los rechazados y los días que quedan de plazo | Imprescindible | 1 | Norma: factura, 3 días calendario ([RS 3-2023](https://www.sunat.gob.pe/legislacion/superin/2023/000003-2023.pdf)); boleta, 5 días individual o 7 en resumen ([RS 114-2019](https://www.sunat.gob.pe/legislacion/superin/2019/114-2019.pdf)) |
| RF-082 | Exigir nombre y documento del cliente cuando la boleta supera S/ 700, o S/ 350 en el caso del reintegro tributario de la Selva | Imprescindible | 1 | Norma: [Reglamento de Comprobantes, art. 8, num. 3.10](https://www.sunat.gob.pe/legislacion/comprob/regla/capituloIII.pdf) |
| RF-083 | Acumular las ventas de hasta S/ 5 sin boleta y emitir al cierre una boleta diaria por el total, salvo que el cliente la pida en el momento | Imprescindible | 1 | Norma: [Reglamento de Comprobantes, art. 15](https://www.sunat.gob.pe/legislacion/comprob/regla/capituloIV.pdf). Útil al vender por unidad |
| RF-084 | Emitir cada nota de crédito contra un solo comprobante y corregir a la vez inventario y caja | Imprescindible | 1 | Norma: [RS 48-2026](https://www.sunat.gob.pe/legislacion/superin/2026/000048-2026.pdf), desde el 1/1/2027 |
| RF-085 | Permitir la baja solo de comprobantes no entregados y dentro del plazo, y guiar hacia la nota de crédito en los demás casos | Imprescindible | 1 | Norma: [SUNAT](https://orientacion.sunat.gob.pe/3529-operatividad); [RS 48-2026](https://www.sunat.gob.pe/legislacion/superin/2026/000048-2026.pdf) |
| RF-086 | Separar en un mismo comprobante los productos con IGV y sin IGV, con la tasa vigente a la fecha | Imprescindible | 1 | Norma: [Ley del IGV, art. 2, inc. p](https://www.sunat.gob.pe/legislacion/igv/ley/capitul1.pdf). El total sigue en 18%, pero su composición cambia hasta 2029 ([SUNAT](https://orientacion.sunat.gob.pe/3053-concepto-tasa-y-operaciones-gravadas-igv-empresas)) **[por confirmar]** |
| RF-087 | Cobrar la bolsa de plástico como ítem aparte, con su impuesto de S/ 0.50 | Imprescindible | 1 | Norma: [impuesto a las bolsas](https://www.gob.pe/7941-impuesto-al-consumo-de-las-bolsas-de-plastico-icbp) **[por confirmar]** si hay bolsas excluidas |
| RF-088 | Permitir que el cliente consulte y descargue sus comprobantes en internet durante al menos un año | Imprescindible | 1 | Norma: [SUNAT](https://orientacion.sunat.gob.pe/3529-operatividad) |
| RF-089 | Registrar los comprobantes impresos usados cuando falla la emisión electrónica y avisar el plazo para informarlos | Importante | 2 | Norma: 7 días calendario según guías de 2015 a 2019 ([SUNAT](https://cpe.sunat.gob.pe/informacion_general/procedimiento_contingencia)) **[por confirmar]** |

### 4.13 Precios, márgenes y reporte de precios a DIGEMID

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-090 | Mostrar costo, precio y margen por presentación, y pedir autorización para vender por debajo del costo | Imprescindible | 1 | Negocio: criterio propio. Se apoya en el costo real de RF-029 |
| RF-091 | Avisar cuando una compra cambia el costo de un producto, mostrar el efecto en el margen y emitir etiquetas nuevas si se aprueba otro precio | Importante | 1 | Negocio: criterio propio. El precio exhibido y el cobrado deben ser iguales |
| RF-092 | Generar la lista comparativa de precios por DCI, de menor a mayor precio, para exhibirla al público | Imprescindible | 1 | Norma: [Ley 29459, art. 39.3](https://www.gob.pe/institucion/minsa/normas-legales/7991662-32033) |
| RF-093 | Generar el archivo de precios de los productos con existencias: código DIGEMID, precio de caja y precio unitario, con IGV y dos decimales como máximo | Imprescindible | 1 | Norma: [RM 341-2011](https://www.gob.pe/institucion/minsa/normas-legales/243759-341-2011-minsa), leída en su texto de 2011. Plantilla actual **[por confirmar]** |
| RF-094 | Revisar el archivo antes del envío, señalar productos sin código DIGEMID, sin precio o con más de dos decimales, y sugerir el código que falta | Imprescindible | 1 | Norma: informar datos incompletos, [1 UIT](https://www.gob.pe/institucion/minsa/normas-legales/6124383-020-2024-sa) (S/ 5,500) o cierre temporal. Competencia: [FarmaTec](https://farmatec.org/blog/guia-definitiva-digemid-reporte-precios-observatorio/) |
| RF-095 | Recordar el envío mensual, señalar precios y productos nuevos desde el último envío y guardar la constancia | Imprescindible | 1 | Norma: [REF, art. 30.3](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1). Negocio: solo 62.76% informó en diciembre de 2025 ([DIGEMID](https://www.digemid.minsa.gob.pe/Archivos/PortalWeb/Informativo/Acceso/Snippf/IndicadoresPrecios/IR_2025_12.pdf)) |
| RF-096 | Comparar los precios propios con los precios de referencia que publica DIGEMID y señalar los que se alejan más | Importante | 2 | Competencia: [INVY](https://www.invyperu.com/sistema-para-boticas-y-farmacias). Fuente pública: [indicador mensual](https://www.digemid.minsa.gob.pe/webDigemid/reportes/2026/indicador-de-precios-de-productos-farmaceuticos/) |
| RF-097 | Permitir solo comisiones neutrales, si la botica las paga (por ejemplo, por venta total del turno), e impedir premios por marca, laboratorio o producto | Deseable | 3 | Norma: [Ley 29459, art. 46, incisos 8 y 9](https://www.gob.pe/institucion/minsa/normas-legales/7991662-32033). Haz revisar el esquema por un abogado |

### 4.14 Genéricos esenciales

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-098 | Registrar si la botica es microempresa, con documento de sustento, y mostrar este módulo como obligación o solo como información | Importante | 2 | Norma: [Ley 29459, art. 27.4](https://www.gob.pe/institucion/minsa/normas-legales/7991662-32033) exime a las microempresas. Cómo se acredita: **[por confirmar]** |
| RF-099 | Traer cargado el listado del Minsa de 434 genéricos esenciales y vincularlo con los productos de la botica | Importante | 2 | Norma: [RM 220-2024](https://www.gob.pe/institucion/minsa/normas-legales/5415087-220-2024-minsa). Competencia: control del mínimo en [MEDEX](https://www.medex.website/) |
| RF-100 | Mostrar e imprimir, por cada ítem del listado, las marcas que se venden, el genérico disponible, sus existencias y la previsión del mes, con aviso antes de que se agote | Importante | 2 | Norma: [REF, art. 32-A](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1). La fórmula de "30% de cada ítem" no tiene ejemplo oficial **[por confirmar]** |

### 4.15 Calidad e inspección

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-101 | Registrar temperatura, y humedad cuando corresponda, por zona y equipo, con hora y responsable, y avisar si falta una lectura | Imprescindible | 1 | Norma: [Manual 7.5.1.14](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa), ítem crítico: 2 UIT (S/ 11,000) |
| RF-102 | Avisar cuando una lectura sale del rango y abrir una incidencia con productos afectados, acción tomada y decisión del QF | Imprescindible | 1 | Norma: [Manual 7.5.1.14](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa); plan de contingencia de frío, [7.5.1.26](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) |
| RF-103 | Llevar el libro de ocurrencias con asientos numerados: ausencias del DT, reemplazos, cambios de QF, reacciones adversas y observaciones | Imprescindible | 1 | Norma: [REF, art. 38](https://busquedas.elperuano.pe/dispositivo/NL/1918578-1); el [Manual 7.3.3](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) admite formato digital. No tenerlo: 0.5 UIT (S/ 2,750) |
| RF-104 | Guardar cada POE con versión, quién lo elaboró, revisó y aprobó, vigencia y constancia de lectura del personal | Importante | 2 | Norma: [Manual 7.1.1.c y 7.3.5](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa), en físico o digital |
| RF-105 | Registrar el programa de capacitación, los asistentes y la constancia en la carpeta de cada trabajador | Importante | 2 | Norma: [Manual 7.2.5](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) |
| RF-106 | Guiar la autoinspección anual con la guía oficial (Anexo 4), y registrar hallazgos, acciones correctivas e informe | Importante | 2 | Norma: [Manual 7.1.3](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa); [RM 810-2024](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa) |
| RF-107 | Reunir en un solo paquete, por rango de fechas, los registros que pide el inspector y que ya están en el sistema | Importante | 1 | Norma: [Manual 7.3.9](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa). Negocio: 666 de 2,272 locales cerrados en operativos dirigidos, de noviembre de 2025 a junio de 2026 ([La República](https://larepublica.pe/sociedad/2026/06/15/clausuran-666-farmacias-en-todo-el-pais-por-vender-medicamentos-vencidos-falsificados-y-sin-registro-sanitario-747045)) |

### 4.16 Farmacovigilancia y alertas

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-108 | Registrar cada SRA con número correlativo, fecha en que se conoció, fecha de envío y los campos del formato oficial | Imprescindible | 1 | Norma: [Manual 7.5.3.9](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) |
| RF-109 | Contar 7 días calendario para las graves y 30 para las leves y moderadas, y guardar la constancia de envío del DT | Imprescindible | 1 | Norma: [Manual 7.5.3.11 y 7.5.3.12](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa). Las graves son ítem crítico: 2 UIT (S/ 11,000) |
| RF-110 | Registrar las alertas de DIGEMID, buscar los lotes afectados en existencias y ventas, inmovilizarlos y dejar constancia de que el personal las leyó | Importante | 1 | Norma: el DT difunde la información de seguridad ([Manual 7.5.3.16](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa)). DIGEMID publica alertas por lote ([ejemplo de 2026](https://www.digemid.minsa.gob.pe/Archivos/Alertas/2026/ALERTA_89-26.pdf)). Lectura automática **[por confirmar]** |

### 4.17 Clientes, datos personales y fidelización

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-111 | Vender sin pedir datos del cliente, salvo cuando una norma lo exige (receta, factura, boleta de más de S/ 700) | Imprescindible | 1 | Norma: los datos de salud son sensibles ([Ley 29733](https://cdn.www.gob.pe/uploads/document/file/272360/Ley%20N%C2%BA%2029733.pdf.pdf); [DS 016-2024-JUS](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1)). Criterio propio |
| RF-112 | Registrar un incidente con datos personales y contar las 48 horas para avisar a la autoridad y a los afectados | Importante | 1 | Norma: [DS 016-2024-JUS, art. 34](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1). No avisar es falta grave, hasta 50 UIT (S/ 275,000) |
| RF-113 | Guardar el consentimiento por cada finalidad (historial, recordatorios, publicidad) con texto, fecha y medio, y no enviar mensajes a quien no aceptó | Imprescindible | 2 | Norma: [Ley 29733, art. 13.6](https://cdn.www.gob.pe/uploads/document/file/272360/Ley%20N%C2%BA%2029733.pdf.pdf); [Ley 32323](https://elperuano.pe/noticia/273332-protege-tus-datos-ley-no-32323-prohibe-publicidad-sin-tu-consentimiento-expreso) **[por confirmar]** su alcance en WhatsApp |
| RF-114 | Guardar y mostrar el historial de compras de un cliente solo si dio su consentimiento escrito, y solo a los roles autorizados | Imprescindible | 2 | Norma: [Ley 29733, art. 13.6](https://cdn.www.gob.pe/uploads/document/file/272360/Ley%20N%C2%BA%2029733.pdf.pdf); [DS 016-2024-JUS, arts. 8 y 9](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1) |
| RF-115 | Entregar, corregir o eliminar los datos de un cliente cuando lo pida, y atender su baja de publicidad en 10 días hábiles | Imprescindible | 2 | Norma: [DS 016-2024-JUS, art. 26](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1). Es la excepción a RF-012. Las recetas que la norma obliga a guardar no se eliminan (criterio propio) |
| RF-116 | Recordar por WhatsApp a pacientes crónicos con consentimiento cuándo se les acaba su medicamento, según cada cuánto compran | Importante | 3 | Competencia: [GoFrugal](https://www.gofrugal.com/retail/chain-management/pharmacy/) y [PioneerRx](https://www.softwareadvice.com/retail/pioneerrx-profile/). Ningún producto peruano revisado lo anuncia |
| RF-117 | Dar puntos por el monto total de compra, sin detallar medicamentos ni ofrecer premios que promuevan su uso | Deseable | 3 | Norma: límite del [REF, art. 55](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1). Aceptación legal del esquema **[por confirmar]** |

### 4.18 Pedidos por WhatsApp o web y delivery

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-118 | Encender este módulo solo cuando se registre la constancia de aviso a la autoridad | Imprescindible | 2 | Norma: [REF, art. 28](https://busquedas.elperuano.pe/dispositivo/NL/744283-2). No avisar: 2 UIT (S/ 11,000) |
| RF-119 | Excluir los controlados del catálogo a distancia y de todo pedido para entregar | Imprescindible | 2 | Norma: [REF, art. 28](https://busquedas.elperuano.pe/dispositivo/NL/744283-2). Multa de 2 UIT (S/ 11,000) o cierre temporal |
| RF-120 | Aplicar a los pedidos las reglas del mostrador: receta, validación del QF, genéricos en DCI primero y precios informados | Imprescindible | 2 | Norma: [REF, art. 49](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1), que incluye los canales digitales |
| RF-121 | Registrar la entrega con repartidor identificado, comprobante, condiciones de transporte y firma de quien recibe | Imprescindible | 2 | Norma: [Manual 7.5.5](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa). Multa de [0.2 a 0.5 UIT](https://busquedas.elperuano.pe/dispositivo/NL/744283-2) (S/ 1,100 a S/ 2,750) |
| RF-122 | Registrar pedidos por canal (WhatsApp, teléfono, web) con estado, hora estimada, zona y tarifa de reparto | Importante | 2 | Competencia: quejas por no saber la hora de llegada ([Boticas y Salud](https://apps.apple.com/pe/app/boticas-y-salud/id1589372839)); tarifas por distrito en [Hogar y Salud](https://www.hogarysalud.com.pe/servicio-de-delivery/) |
| RF-123 | Ofrecer un catálogo web con precio y disponibilidad, sin agregar nada por defecto al pedido del cliente | Deseable | 3 | Norma: el [DL 1729](https://busquedas.elperuano.pe/dispositivo/NL/2486266-3) prohíbe productos agregados por defecto **[por confirmar]** su reglamento |

### 4.19 Reclamos

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-124 | Llevar el Libro de Reclamaciones virtual con número correlativo, copia al cliente, conteo de 15 días hábiles y respuesta registrada | Importante | 2 | Norma: plazo según [Indecopi](https://www.gob.pe/institucion/indecopi/noticias/641594-modifican-). El libro virtual obliga a quien vende por medios virtuales ([DS 011-2011-PCM](https://www1.inei.gob.pe/media/libro_reclamaciones/DS011_2011_PCM.pdf)) **[por confirmar]**. El físico sirve al inicio |
| RF-125 | Registrar las quejas sobre productos y atención, ligarlas al lote cuando corresponda y anotar la solución | Importante | 2 | Norma: [Manual 7.1.2](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa), ítem mayor: 1 UIT (S/ 5,500). Puede llevarse en papel al inicio |

### 4.20 Varias sucursales

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-126 | Llevar por cada local sus existencias, precios, DT, libros y reportes, y consultar la disponibilidad en los demás | Importante | 2 | Norma: un DT por establecimiento ([REF, art. 11](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa)). Negocio: un boletín de DIGEMID define cadena desde 5 locales, así que hay independientes con 2 a 4 ([diciembre de 2025](https://api-repositorio-digemid.minsa.gob.pe/server/api/core/bitstreams/394b0739-a48a-45c6-a32a-dea8e7d9e472/content)). Otro extracto usa 15 |
| RF-127 | Trasladar productos entre locales con su lote y mantenerlos en tránsito hasta que el destino confirme | Importante | 2 | Competencia: traslados en [Farmasis](https://farmasis.site/) y [AVII](https://sistemaparaboticas.pe/regiones/lima/) |
| RF-128 | Emitir la guía de remisión electrónica antes de cada traslado entre locales | Importante | 2 | Norma: [motivo 04, fuente secundaria](https://www.invyperu.com/blog/guia-de-remision-electronica-peru); sancionable desde setiembre de 2026 según [otra](https://cpesunat.com/guias-de-remision-electronica-sunat/) **[por confirmar]** |

### 4.21 Reportes y panel del dueño

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-129 | Mostrar al propietario, desde su celular, las ventas del día, cierres de caja, diferencias, anulaciones y productos por agotarse | Importante | 1 | Competencia: app incluida en [Sysfarma](https://sysfarma.pe/); [Trier](https://www.triersistemas.com.br/trier-app-gestor-farma/) en Brasil |
| RF-130 | Reportar ventas y margen por producto y laboratorio, productos sin rotación y pérdidas por vencidos, faltantes y descuentos | Importante | 2 | Competencia: reportes de margen en [MEDEX](https://www.medex.website/). Negocio: clasificación por rotación propuesta en una [tesis](https://repositorio.upn.edu.pe/handle/11537/1402/browse?type=subject&value=Almacenes) |
| RF-131 | Señalar anulaciones, descuentos y ajustes fuera de lo normal por usuario y turno | Importante | 2 | Criterio propio: ayuda a detectar pérdidas internas. No hay medición del sector |

### 4.22 Contabilidad y exportaciones

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-132 | Exportar a Excel las ventas, compras, notas, inventario y bajas del periodo para el contador | Imprescindible | 1 | Negocio: el contador necesita el mes completo para el registro de ventas y compras ([RS 75-2026](https://www.sunat.gob.pe/legislacion/superin/2026/000075-2026.pdf)) |
| RF-133 | Conservar los comprobantes y las respuestas de SUNAT por al menos 5 años | Imprescindible | 1 | Norma: [SUNAT](https://orientacion.sunat.gob.pe/3529-operatividad) obliga a conservarlos. Los 5 años vienen de una [fuente secundaria](https://verifac.pe/blog/conservacion-comprobantes-quien-y-cuanto/) **[por confirmar]** |
| RF-134 | Comparar las ventas y compras del mes con la propuesta del SIRE y mostrar las diferencias antes del vencimiento | Importante | 2 | Norma: [RS 75-2026](https://www.sunat.gob.pe/legislacion/superin/2026/000075-2026.pdf) obliga a llevar los registros por el SIRE |
| RF-135 | Entregar a la botica todos sus datos en archivos legibles cuando los pida o deje el servicio | Importante | 1 | Criterio propio: quita el miedo a cambiar de sistema y permite cumplir los plazos de la sección 6 |

### 4.23 Servicios complementarios

| ID | El sistema debe... | Prioridad | Etapa | Por qué |
|---|---|---|---|---|
| RF-136 | Encender un servicio solo cuando se registren su área específica, el personal calificado y la constancia de aviso previo a la autoridad | Imprescindible | 3 | Norma: [REF, art. 55](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1). Multa de 0.5 UIT (S/ 2,750), [inf. 40](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa). La toma de presión entra por aquí: la [RM 734-2025](https://www.gob.pe/institucion/minsa/normas-legales/7352151-734-2025-minsa) no la menciona **[por confirmar]** |
| RF-137 | Impedir la creación de servicios prohibidos y mantener apagadas la glucosa y las pruebas rápidas hasta contar con respuesta escrita de la DIRIS | Imprescindible | 3 | Norma: [RM 734-2025](https://www.gob.pe/institucion/minsa/normas-legales/7352151-734-2025-minsa). Multa de 1 UIT (S/ 5,500), [inf. 42](https://www.gob.pe/institucion/minsa/normas-legales/6124383-020-2024-sa) |
| RF-138 | Registrar cada inyectable aplicado: paciente, producto, lote, receta, quién lo aplicó y fecha | Deseable | 3 | Norma: permitido con condiciones según el Minsa ([Andina, visto en extracto](https://andina.pe/agencia/noticia-minsa-se-pronuncia-sobre-servicios-complementarios-las-farmacias-y-boticas-987339.aspx)). Los campos son criterio propio |
| RF-139 | Llevar el seguimiento farmacoterapéutico (control del QF sobre los medicamentos de un paciente) con aceptación firmada y ficha | Deseable | 3 | Norma: [Manual 7.5.4](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa), servicio opcional |

## 5. Calendario de obligaciones y plazos

| Qué | Plazo | A quién | Base |
|---|---|---|---|
| Informar precios | Al menos una vez al mes con archivo o formulario, y cuando cambia un precio o entra un producto. Con conexión directa, solo cuando hay cambios | DIGEMID | [RM 341-2011, 5.1.4 y 5.1.5](https://www.gob.pe/institucion/minsa/normas-legales/243759-341-2011-minsa); [REF, art. 30.3](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1) |
| Rectificar precios informados | Una sola vez, dentro de 7 días hábiles | DIGEMID | [RM 341-2011](https://www.gob.pe/institucion/minsa/normas-legales/243759-341-2011-minsa) |
| Balance de controlados (listas II A, III A, III B y III C) | Trimestral, dentro de 15 días calendario del cierre. El cierre es el último día útil del trimestre | DIRIS o DIRESA | [DS 023-2001-SA, art. 50](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) |
| Entregar controlados vencidos o deteriorados | Al menos una vez al año | Autoridad de salud | [DS 024-2020-SA, art. 55](https://www.gob.pe/institucion/minsa/normas-legales/7992170-024-2020-sa) |
| Informar una receta falsa de controlados | 48 horas | Autoridad de salud | [DS 023-2001-SA, art. 35](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) |
| Robo, siniestro o merma de controlados | Denuncia inmediata y copia a la autoridad | Policía y autoridad de salud | [DS 023-2001-SA, art. 43](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) |
| Reacción adversa grave | 7 días calendario desde que se conoce | Centro de Referencia Regional de Farmacovigilancia | [Manual 7.5.3.12](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa) |
| Reacción adversa leve o moderada | 30 días calendario | El mismo centro | [Manual 7.5.3.12](https://www.gob.pe/institucion/minsa/normas-legales/6215483-810-2024-minsa) |
| Producto sospechoso detectado al recibir | 48 horas | Autoridad de salud | [REF, art. 47](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) |
| Renuncia del DT o del QF asistente | 10 días calendario. Sin DT la botica no debe funcionar | DIRIS o DIRESA | [REF, art. 16](https://busquedas.elperuano.pe/dispositivo/NL/1918578-1) |
| Ingreso de un nuevo DT o QF asistente | Antes de que empiece | DIRIS o DIRESA | [REF, art. 16](https://busquedas.elperuano.pe/dispositivo/NL/1918578-1) |
| Cambio de nombre, razón social, representante u horarios | Antes del cambio | DIRIS o DIRESA | [REF, art. 22](https://busquedas.elperuano.pe/dispositivo/NL/1918578-1); [art. 32](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) |
| Empezar delivery, venta web o un servicio complementario | Aviso previo | DIRIS o DIRESA | [REF, art. 28](https://busquedas.elperuano.pe/dispositivo/NL/744283-2); [art. 55](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1) |
| Cierre temporal | Avisar antes; máximo 12 meses | DIRIS o DIRESA | [REF, art. 23](https://busquedas.elperuano.pe/dispositivo/NL/2407910-1) |
| Temperatura de cadena de frío | Verificación diaria. La temperatura ambiente sigue la frecuencia del POE | Registro interno | [Manual 7.5.1.21](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) |
| Inventario físico | Al menos una vez al año | Registro interno | [Manual 7.5.1.18](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) |
| Autoinspección con informe | Al menos una vez al año | Registro interno | [Manual 7.1.3](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) |
| Destrucción de vencidos no controlados | Al menos una vez al año | Registro interno | [REF, art. 31](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa) |
| Avisar a SUNAT la destrucción, para deducir la pérdida | Al menos 2 días hábiles antes | SUNAT | [DS 086-2020-EF](https://busquedas.elperuano.pe/api/visor_html/1865658-2) |
| Informe y acta de esa destrucción | 5 días hábiles y 10 días hábiles después **[por confirmar]** | SUNAT | [RS 237-2023](https://ww3.sunat.gob.pe/legislacion/superin/2023/000237-2023.pdf); [guía SUNAT](https://emprender.sunat.gob.pe/node/189) |
| Enviar facturas y sus notas | 3 días calendario; pasado el plazo no valen como factura electrónica | SUNAT | [RS 3-2023](https://www.sunat.gob.pe/legislacion/superin/2023/000003-2023.pdf) |
| Enviar boletas | 5 días calendario una por una, o 7 en resumen diario | SUNAT | [RS 114-2019](https://www.sunat.gob.pe/legislacion/superin/2019/114-2019.pdf) |
| Dar de baja un comprobante no entregado | 7 días calendario. Desde el 1/1/2027 se cuentan desde el día siguiente a su generación | SUNAT | [RS 48-2026](https://www.sunat.gob.pe/legislacion/superin/2026/000048-2026.pdf); [RS 143-2026](https://www.sunat.gob.pe/legislacion/superin/2026/000143-2026.pdf) |
| Registro de ventas y compras (SIRE) | Mensual, según cronograma | SUNAT | [RS 75-2026](https://www.sunat.gob.pe/legislacion/superin/2026/000075-2026.pdf); [cronograma](https://www.sunat.gob.pe/orientacion/cronogramas/cronoRegistroC-V-2026.html) |
| Responder reclamos y quejas | 15 días hábiles | Cliente | [Indecopi](https://www.gob.pe/institucion/indecopi/noticias/641594-modifican-) |
| Atender la baja de publicidad | 10 días hábiles | Cliente | [DS 016-2024-JUS, art. 26](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1) |
| Avisar un incidente con datos de salud | 48 horas | Autoridad de Datos Personales, afectados y, si es digital, Centro Nacional de Seguridad Digital | [DS 016-2024-JUS, art. 34](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1) |
| Revisar usuarios y permisos | Cada 6 meses | Registro interno | [DS 016-2024-JUS, arts. 46 a 48](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1) |
| Oficial de Datos Personales | Microempresa: desde el 30/11/2028. Pequeña empresa: desde el 30/11/2027. Confirmar si alcanza a toda botica | Autoridad de Datos Personales | [DS 016-2024-JUS, art. 37 y cronograma](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1) |

## 6. Datos que se deben conservar y por cuánto tiempo

| Dato | Tiempo mínimo | Base y observación |
|---|---|---|
| Recetas especiales y recetas retenidas de controlados | 2 años | [DS 023-2001-SA, arts. 30 y 36](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa). Las originales de receta especial van con el balance; la botica archiva la copia |
| Copia del balance trimestral | La norma no fija plazo en lo revisado | [DS 023-2001-SA, art. 50](https://www.gob.pe/institucion/minsa/normas-legales/255646-023-2001-sa) pide archivarla |
| Copia de la receta común | 1 año desde la venta **[por confirmar]** | [DS 015-2009-SA](https://www.gob.pe/institucion/minsa/normas-legales/245999-015-2009-sa). No se halló derogación, pero no consta que hoy se exija en inspección |
| Temperatura, inventarios, bajas, capacitaciones y POE | **La norma no fija plazo** | [Manual BPOF](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa). Propongo que la botica elija el plazo y que nada se borre solo |
| Libros de ocurrencias y de controlados, registro de SRA | No se halló plazo | [REF, art. 38](https://busquedas.elperuano.pe/dispositivo/NL/1918578-1) y [Manual 7.5.3.9](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa) piden tenerlos al día y disponibles. Propongo no borrarlos |
| Comprobantes, notas, resúmenes y bajas | 5 años o hasta la prescripción, lo que sea mayor **[por confirmar]** | [SUNAT](https://orientacion.sunat.gob.pe/3529-operatividad) obliga a conservarlos; el plazo viene de una [fuente secundaria](https://verifac.pe/blog/conservacion-comprobantes-quien-y-cuanto/) |
| Consulta web de comprobantes para el cliente | 1 año | [SUNAT](https://orientacion.sunat.gob.pe/3529-operatividad). Es tiempo de acceso para el cliente, no de archivo |
| Hojas del Libro de Reclamaciones | 2 años **[por confirmar]** | [DS 011-2011-PCM](https://www1.inei.gob.pe/media/libro_reclamaciones/DS011_2011_PCM.pdf), visto en extracto |
| Registro de accesos y cambios sobre datos personales | 2 años | [DS 016-2024-JUS, arts. 46 a 48](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1) |
| Consentimientos de clientes | La norma no fija plazo en lo revisado | [DS 016-2024-JUS, art. 9](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1): la botica debe poder probarlos. Guárdalos mientras uses el dato y mientras puedan reclamarte |
| Historial de compras de un cliente | Solo mientras dure su consentimiento | Criterio propio, a partir de la [Ley 29733](https://cdn.www.gob.pe/uploads/document/file/272360/Ley%20N%C2%BA%2029733.pdf.pdf) |

## 7. Qué hace la competencia

Esta sección sale de extractos de buscador sobre las webs de los propios vendedores. No hubo demostraciones ni se abrieron las páginas completas. Que una función no figure aquí significa que no la vi anunciada, no que el producto no la tenga. Los precios deben reconfirmarse: varios vendedores publican montos distintos en sus propias páginas.

### Productos peruanos

| Producto | Precio publicado | Lo que anuncia |
|---|---|---|
| [Sysfarma](https://sysfarma.pe/) | S/ 69 al mes con IGV; licencia local S/ 999 | FEFO, catálogo DIGEMID, SUNAT, app para el dueño y [venta con receta que no cierra sin sus datos](https://sysfarma.pe/blog/guia-digemid-farmacias) |
| [FarmaTec](https://farmatec.org/) | S/ 29.90, S/ 49.90 y S/ 74.90 al mes (SUNAT en el plan más alto); licencia local S/ 850 y S/ 1,599 | Venta fraccionada, [sugerencia de código DIGEMID](https://farmatec.org/blog/guia-definitiva-digemid-reporte-precios-observatorio/), libro de controlados, [lectura de facturas](https://farmatec.org/blog/comparativa-software-farmaceutico-peru-sysfarma-farmasystem-neopharm-farmatec/) |
| [INVY](https://www.invyperu.com/sistema-para-boticas-y-farmacias) | S/ 169, S/ 229 y S/ 289 al mes con IGV | FEFO, genérico sugerido en caja, archivo para DIGEMID, comparación con la mediana del Observatorio |
| [MEDEX](https://www.medex.website/) | S/ 65 al mes sin SUNAT; S/ 100 con SUNAT | Comparación de precios entre droguerías y control del mínimo de genéricos |
| [AVII](https://sistemaparaboticas.pe/regiones/lima/) | No público | Venta por caja, blíster y unidad, registro de psicotrópicos y balance trimestral, varios locales |
| [Farmasis](https://farmasis.site/) | No público | Alertas a 1, 3 y 6 meses, archivo para DIGEMID, traslados entre locales |
| [FarmaSystem](https://www.farmasystem.pe/) | Pago único, monto no público | Venta fraccionada, reportes DIGEMID, fidelización, web y móvil |
| [NEOPharm](https://www.neopharmperu.com/) | Por cotización | SUNAT, varios locales, cierre por turno, "integración DIGEMID automática" (alcance no comprobado) |
| [Adesynet](https://www.adesynet.com/cadenas-de-oro/) | No público | Hasta 200 locales, precios por local, comisiones |
| [LOLFAR](https://www.lolimsa.com.pe/productos/software-de-gestion-farmaceutica/) | No público | 30 módulos; [implementación de 4 a 16 semanas](https://www.lolimsa.com.pe/wp-content/uploads/2018/09/lolfar.pdf) |

De 16 productos comparados, 12 anuncian lotes o FEFO, 12 el archivo de precios y 14 SUNAT. Esas funciones te permiten entrar al mercado, pero no te distinguen. También hay ofertas informales de pago único, en su mayoría entre S/ 250 y S/ 550 ([Mercado Libre](https://listado.mercadolibre.com.pe/computacion/software-pc/aplicaciones-comerciales/sistema-para-farmacia-y-botica)).

### Los vacíos que puedes aprovechar

| Vacío | Productos que lo anuncian | RF |
|---|---|---|
| Mínimo de genéricos esenciales | 1 (MEDEX) | RF-099, RF-100 |
| Balance trimestral de controlados | 1 (AVII) | RF-072 |
| Precio propio frente a la mediana | 1 (INVY) | RF-096 |
| Comparación entre droguerías | 1 (MEDEX) | RF-033 |
| Recordatorio para pacientes crónicos | Ninguno | RF-116 |
| Alertas de interacciones y alergias | Ninguno | RF-066 |
| Temperatura, libro de ocurrencias, turno del QF, reacciones adversas y alertas por lote | No aparecieron, pero tampoco se buscaron uno por uno. Verifícalo en demos | RF-101, RF-103, RF-009, RF-108, RF-110 |

### Ideas de afuera que se pueden adaptar

| Idea | Dónde se vio | Cómo llevarla a una botica peruana |
|---|---|---|
| Sugerencia de compra por demanda | [Trier](https://www.triersistemas.com.br/) y [Linx](https://mkt.linx.com.br/linx-big-farma-para-farmacias), Brasil | RF-032 |
| Búsqueda de sustitutos por principio activo y devolución de vencidos al proveedor | [Marg ERP](https://margcompusoft.com/pharmacy-software.html), India | RF-019, RF-037 |
| Recordatorio de reposición según cada cuánto compra el paciente | [GoFrugal](https://www.gofrugal.com/retail/chain-management/pharmacy/), India; [PioneerRx](https://www.softwareadvice.com/retail/pioneerrx-profile/), Estados Unidos | RF-116, por WhatsApp y con consentimiento |
| App del dueño con vista por local | [Trier](https://www.triersistemas.com.br/trier-app-gestor-farma/), Brasil | RF-129 |
| Registro de temperatura y vencimientos en un solo reporte | [PosPharm](https://pospharm.com/), México | RF-101, RF-107 |
| Seguir vendiendo sin internet | [SIFO](https://puntodeventa.com.mx/software-punto-de-venta-para-farmacias.php), México | RF-055 |

En las apps de las cadenas se repiten dos quejas: no saber a qué hora llega el pedido ([Boticas y Salud](https://apps.apple.com/pe/app/boticas-y-salud/id1589372839)) y cancelaciones sin explicación ([Inkafarma](https://chrome-stats.com/d/com.globant.inkafarma)). Una botica de barrio puede ganar ahí con un estado claro y una hora estimada (RF-122).

## 8. Alcance propuesto por etapas

**Primera versión: vende bien y pasa la inspección.** Para una botica independiente de un local. Según DIGEMID, 85.3% de las boticas y farmacias son independientes ([boletín a diciembre de 2025, visto en extracto](https://api-repositorio-digemid.minsa.gob.pe/server/api/core/bitstreams/394b0739-a48a-45c6-a32a-dea8e7d9e472/content)). Son 91 requerimientos. Es una primera versión grande porque casi todo responde a una obligación diaria.

**Segunda versión: compra mejor, pierde menos y crece.** Agrega canjes, sugerencia de compra, genéricos esenciales, documentos de calidad, delivery, reclamos y varios locales. Son 37 requerimientos.

**Tercera versión: relación con el paciente y servicios.** Agrega recordatorios para crónicos, catálogo web, comparación de droguerías y servicios complementarios. Son 11 requerimientos.

| Módulo | Primera versión | Segunda | Tercera |
|---|---|---|---|
| Configuración y perfil de la botica | RF-001 a RF-005 | RF-006 | - |
| Usuarios, permisos y auditoría | RF-007 a RF-013 | - | - |
| Catálogo de productos | RF-014 a RF-023 | RF-024 | - |
| Compras y recepción | RF-025 a RF-029 | RF-030 a RF-032 | RF-033 |
| Proveedores y canjes | RF-034 | RF-035 a RF-037 | - |
| Inventario, lotes y vencimientos | RF-038 a RF-046 | RF-047 | - |
| Bajas y destrucción | RF-048 a RF-050 | RF-051 | - |
| Punto de venta y venta fraccionada | RF-052 a RF-057 | RF-058 | - |
| Receta y dispensación | RF-059 a RF-064 | - | RF-065, RF-066 |
| Medicamentos controlados | RF-067 a RF-073 | RF-074 | - |
| Caja y medios de pago | RF-075 a RF-078 | RF-079 | - |
| Comprobantes SUNAT | RF-080 a RF-088 | RF-089 | - |
| Precios, márgenes y reporte de precios a DIGEMID | RF-090 a RF-095 | RF-096 | RF-097 |
| Genéricos esenciales | - | RF-098 a RF-100 | - |
| Calidad e inspección | RF-101 a RF-103, RF-107 | RF-104 a RF-106 | - |
| Farmacovigilancia y alertas | RF-108 a RF-110 | - | - |
| Clientes, datos personales y fidelización | RF-111, RF-112 | RF-113 a RF-115 | RF-116, RF-117 |
| Pedidos por WhatsApp o web y delivery | - | RF-118 a RF-122 | RF-123 |
| Reclamos | - | RF-124, RF-125 | - |
| Varias sucursales | - | RF-126 a RF-128 | - |
| Reportes y panel del dueño | RF-129 | RF-130, RF-131 | - |
| Contabilidad y exportaciones | RF-132, RF-133, RF-135 | RF-134 | - |
| Servicios complementarios | - | - | RF-136 a RF-139 |

**Imprescindibles que no están en la primera versión.** Son 9: RF-113 a RF-115, RF-118 a RF-121, RF-136, RF-137. Pertenecen a clientes, delivery y servicios, y solo son obligatorios si ese módulo existe. Ninguno de esos módulos debe salir a la venta sin ellos.

**Cuándo adelantar genéricos esenciales.** RF-098 a RF-100 son una obligación con multa para la botica que no es microempresa. Muchas independientes probablemente lo sean (ventas de hasta 150 UIT, S/ 825,000 al año), pero no verifiqué cómo se acredita en una inspección. Si tu primer cliente no es microempresa, pasa ese módulo a la primera versión.

**Si necesitas salir antes.** Empieza con boticas que no vendan controlados. Usa RF-016 para reconocer esos productos y bloquear su registro. Así postergas RF-050, RF-067 a RF-073. Pregunta en las entrevistas cuántas cumplen eso: el proyecto de lista IV B de 2026 incluye alprazolam, clonazepam, sertralina y tramadol, entre otros ([RM 831-2026](https://www.gob.pe/institucion/minsa/normas-legales/8615141-831-2026-minsa)).

### Qué no construir

| Qué | Por qué |
|---|---|
| Teleconsulta, consultorio o campañas médicas | Prohibidos en boticas, también en forma virtual ([RM 734-2025](https://www.gob.pe/institucion/minsa/normas-legales/7352151-734-2025-minsa)). Multa de 1 UIT ([inf. 42](https://www.gob.pe/institucion/minsa/normas-legales/6124383-020-2024-sa)) |
| Laboratorio o toma de muestras | Prohibidos por la misma [RM 734-2025](https://www.gob.pe/institucion/minsa/normas-legales/7352151-734-2025-minsa) |
| Glucosa y pruebas rápidas | Zona gris: la norma no las menciona y usan una muestra de sangre. Apagadas hasta tener respuesta escrita de la DIRIS |
| Delivery o venta web de controlados | Prohibido ([REF, art. 28](https://busquedas.elperuano.pe/dispositivo/NL/744283-2)). Multa de 2 UIT o cierre temporal |
| Comisiones por marca, laboratorio o producto | Prohibido inducir marcas frente a genéricos en DCI ([Ley 29459, art. 46](https://www.gob.pe/institucion/minsa/normas-legales/7991662-32033)) |
| Canjes de envases, sorteos y premios con medicamentos | Prohibidos ([REF, art. 55](https://busquedas.elperuano.pe/dispositivo/NL/2337937-1)). Multa de 1 UIT |
| Inteligencia artificial que recomiende tratamientos | Decide el QF. Además, salud sería un sector con obligaciones propias en la [norma de IA](https://busquedas.elperuano.pe/dispositivo/NL/2436426-1) **[por confirmar]** ([fuente secundaria](https://aigovernance.pe/cumplimiento-ley-31814/)) |
| Mercado mayorista propio con droguerías | OpenMed dejó ese camino por la baja digitalización del sector ([Infomercado](https://infomercado.pe/openmed-integra-inteligencia-artificial-y-expande-sus-servicios-con-farmacia-propia/)). Empieza por leer facturas |
| Intercambio de productos por vencer entre boticas | Existe en Estados Unidos ([RxMart](https://rxmart.com/)), pero no confirmé que la norma peruana lo permita |
| Compartir precios futuros entre boticas o por medio de droguerías | Indecopi multó a cinco cadenas por concertar precios en 2016 ([Andina](https://andina.pe/agencia/noticia-sancionan-a-5-cadenas-farmacias-s-89-millones-concertar-precios-637084.aspx)). Usa solo precios públicos |
| Dispensación de cannabis medicinal | Solo para boticas con licencia ([DS 004-2023-SA](https://www.gob.pe/institucion/minsa/normas-legales/4139565-004-2023-sa)). Muy pocos clientes al inicio (criterio propio) |
| Planilla y control de asistencia | No te distingue. Además, el libro de ocurrencias no sirve como control de asistencia ([Manual BPOF](https://www.gob.pe/institucion/minsa/normas-legales/3302257-554-2022-minsa)) |

## 9. Requisitos generales de comportamiento

Las metas en números son propuestas mías para que puedas probarlas con usuarios.

| ID | Qué debe notar el usuario |
|---|---|
| RG-01 | **Rapidez.** Una venta común de un producto sin receta se completa en 15 segundos o menos. El ticket promedio en analgésicos y antigripales es de S/ 6.50 a S/ 7 ([Worldpanel, 2025](https://www.infobae.com/peru/2025/07/24/el-invierno-no-da-tregua-cuanto-gastan-los-peruanos-en-la-compra-de-analgesicos-y-antigripales-segun-worldpanel-by-numerator/)), así que cada minuto de atención pesa |
| RG-02 | **Funciona sin internet.** Se puede vender, cobrar, imprimir el rótulo y consultar lotes durante un día completo sin conexión, sin perder nada al volver |
| RG-03 | **Reglas con fecha.** Cuando cambia una norma, el usuario ve qué cambió y desde cuándo. Las ventas antiguas conservan la regla de su momento |
| RG-04 | **Nada se pierde.** Si se malogra el equipo, la botica recupera su información hasta el último día trabajado. La ley de datos pide copias de respaldo verificadas ([DS 016-2024-JUS](https://busquedas.elperuano.pe/dispositivo/SE/2349653-1)) |
| RG-05 | **Fácil de aprender.** Un técnico nuevo hace sus primeras ventas sin ayuda después de una hora de práctica |
| RG-06 | **Mensajes que explican.** Cada bloqueo dice en una frase qué falta, quién puede resolverlo y qué norma lo pide |
| RG-07 | **Datos reservados.** Las recetas y el historial de clientes no quedan a la vista del público ni de quien no los necesita |
| RG-08 | **Sin sorpresas de precio.** Lo que la ley obliga (comprobantes, controlados, reporte de precios) está en el plan básico. Hoy varios competidores lo reservan a planes altos |
| RG-09 | **No promete de más.** El sistema prepara y recuerda. La responsabilidad sigue siendo del DT y del propietario, y así debe decirlo |

## 10. Qué falta confirmar

El sitio de DIGEMID bloqueó el acceso durante la investigación. Por eso no se revisaron su catálogo, su plantilla de precios ni sus alertas en la fuente.

### Consultas por escrito antes de construir

| A quién | Pregunta | Qué cambia en el producto |
|---|---|---|
| DIGEMID o DIRIS | ¿Qué aceptan como "sistema computarizado calificado" para el libro de controlados? ¿Reemplaza al libro visado o van juntos? | RF-070 |
| DIGEMID | ¿Cuál es la plantilla vigente del reporte de precios, cómo se obtiene la conexión directa y cada cuánto se actualiza el catálogo? Lo leído es de 2011 | RF-017, RF-093, RF-094 |
| DIRIS o DIRESA | ¿Qué formato usa cada región para el balance? ¿Se acepta por mesa de partes virtual? La ficha de DIRIS Lima Sur describe [entrega presencial](https://www.gob.pe/81845-presentar-balance-trimestral-de-sustancias-o-productos-farmaceuticos-sujetos-a-fiscalizacion-sanitaria) | RF-072 |
| DIGEMID | ¿Cuál es la lista vigente de productos controlados? ¿Se aprobó el proyecto que la cambia? | RF-016 |
| DIRIS | ¿Se permiten glucosa capilar, pruebas rápidas y toma de presión? ¿Con qué condiciones? | RF-137, RF-136 |
| DIRIS | ¿Cómo se acredita ser microempresa y cómo se calcula el 30% por ítem? | RF-098, RF-100 |
| DIRIS | ¿Se exige hoy la copia de la receta común por un año? ¿Cuánto tiempo se guardan los registros del Manual? | RF-064 |
| SUNAT o contador | ¿Será obligatorio el código de producto desde 2027? Solo lo afirman blogs que se contradicen ([Kom](https://kom.pe/codigo-de-producto-sunat-2027-que-cambia-en-tus-facturas-y-boletas/), [Factuel](https://factuel.pe/blog/codigo-de-producto-sunat-obligatorio-desde-el-1-de-enero-de-2027)) | RF-014 |
| SUNAT, MEF o DIGEMID | ¿Cuál es la lista vigente de medicamentos sin IGV para cáncer, VIH y diabetes? La última hallada es de [2017](https://www.mef.gob.pe/es/normatividad-sp-9322/por-temas/medicamentos-oncologicos-vihsida-y-diabetes/19431-decreto-supremo-n-010-2017-sa/file) | RF-022 |
| Contador | ¿Siguen vigentes los plazos de 5 y 10 días hábiles tras la destrucción? ¿Qué traslados no necesitan guía? ¿Cuántos años se guardan los comprobantes? | RF-051, RF-128, RF-133 |
| Abogado de datos personales | ¿Conservar recetas cabe como mandato legal? ¿Necesita oficial de datos la botica, y también tu empresa como encargada de los datos? ¿Qué contrato firman? | RF-064, RF-113, RF-114 |
| Abogado de consumo y salud | ¿Qué comisiones y programas de puntos son aceptables? ¿El primer mensaje por WhatsApp para pedir permiso está permitido? | RF-097, RF-117, RF-113 |

### Doce preguntas para dueños de botica

1. Cuéntame tu última venta perdida. ¿Qué pidió el cliente y por qué no la hiciste?
2. ¿Cuánto botaste en vencidos el último año y cómo te diste cuenta?
3. ¿Qué droguerías te aceptan canjes, con cuántos meses de anticipación y qué documentos te piden?
4. ¿Cómo decides qué comprar? ¿Recibes bonificaciones o crédito, y cómo los anotas?
5. ¿En qué horario está tu QF? ¿Qué hacen cuando llega una receta y no está?
6. ¿Vendes controlados? ¿Quién llena el libro y el balance, y cuánto tiempo toma?
7. ¿Quién sube tus precios a DIGEMID? ¿Te saltaste algún mes? ¿Por qué?
8. En tu última inspección, ¿qué te pidieron y qué no encontraste rápido?
9. ¿Qué parte de tus ventas es por unidad o blíster? ¿Cómo rotulas lo que entregas?
10. ¿Qué parte cobras por Yape o Plin, a qué celular llega y cómo lo cuadras al cierre?
11. ¿Cuántas veces al mes te quedas sin internet o sin luz? ¿Qué haces en ese momento?
12. ¿Qué sistema usas hoy, cuánto pagas, qué te molesta y qué tendría que pasar para que lo cambies?
