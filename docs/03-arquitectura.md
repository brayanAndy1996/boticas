# 03 · Arquitectura

*Pasos 0.2 (Riesgo del dominio) y 0.3 (Arquitectura y stack). Corte: 2026-12-22. Estado: **aprobado por el usuario (puerta 2), 2026-12-22**.*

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

---

*Secciones 2 a 8: paso 0.3 (Arquitectura y stack). Corte: 2026-12-22. Estado: **aprobado por el usuario (puerta 2), 2026-12-22**. Critican y reemplazan el plan previo de `reports/`. Las versiones se consultaron hoy en crates.io, registry.npmjs.org y Docker Hub. "Comprobado" quiere decir ejecutado hoy en PostgreSQL 16.16, Rust 1.97 y Node 22; el detalle está en 8.2. Cada decisión cara de revertir tiene su ADR en `docs/adr/`.*

## 2. Opciones comparadas

**Fijo:** backend en Rust, en un VPS, con PostgreSQL, y un puesto de caja que vende 48 horas sin internet. **Abierto:** con qué se hacen el puesto de caja, el celular y la web.

Términos que se usan abajo. *Tauri*: herramienta que mete pantallas web dentro de un programa instalable cuyo motor es Rust. *React* y *TypeScript*: la biblioteca de pantallas más usada y JavaScript con tipos. *SQLite*: base de datos que vive en un archivo del propio equipo. *Web instalable*: página que se agrega a la pantalla de inicio del celular y se abre como una app. *WebAssembly*: formato que permite ejecutar Rust dentro del navegador. *OpenAPI*: descripción formal de la API, de la que se genera código.

| | A · Plan previo | B · Puesto instalado y una sola web | C · Todo en el navegador |
|---|---|---|---|
| Puesto de caja | Programa de Windows con Tauri 2 | Igual que A | Web instalada desde Chrome o Edge |
| Celular | App Android con Tauri 2 | La misma web del panel, instalable | Igual que B |
| Panel | Web en React | Web en React: una sola para panel y celular | Web en React |
| Dónde corren las reglas en Rust | Servidor, puesto y celular | Servidor y puesto | Servidor; en el navegador, como WebAssembly |
| Base local | SQLite en puesto y celular | SQLite solo en el puesto | SQLite dentro del navegador |
| **Funcional** | | | |
| Vender 48 h sin internet sin perder nada | Sí | Sí | Con riesgo: el navegador puede borrar su almacenamiento, y allí estaría la numeración de comprobantes |
| Ticketera de 80 mm | Directa | Directa | Por el diálogo de impresión o un programa auxiliar |
| Escanear con la cámara | Complemento oficial de Tauri (2.5.3) | Lector del navegador, con la biblioteca `barcode-detector` 3.2 de respaldo | Igual que B |
| Recibir y contar en el celular sin internet | Sí | No en el piloto: sin internet se hace en el puesto de caja | No |
| Actualizar equipos (PL-07) | Dos mecanismos: Windows y Android | Uno: Windows. La web se actualiza sola | Ninguno |
| **Costo y operación por una persona** | | | |
| Servidores | Igual en las tres | Igual | Igual |
| Cadenas de compilación que mantener | 3: Linux, Windows y Android (sus kits SDK y NDK, firma, distribución) | 2: Linux y Windows | 1: Linux |
| Gastos fuera de servidores | Firma de Windows; cuenta de tienda si se publica | Firma de Windows | Ninguno |
| Aplicaciones que probar de punta a punta | 3 | 2 | 1, con piezas poco usadas |
| **Apta para agentes** (paso 0.3) | | | |
| 1 Tipado y compilador estrictos | Rust y TypeScript estricto | Igual | Igual |
| 2 Popular y estable | En escritorio sí (57 millones de descargas). En Android es joven: su lector suma 0.35 millones, y Tauri 3 ya está en alfa | Tauri solo en escritorio; lo demás es web corriente | SQLite en navegador e impresión web tienen pocos ejemplos |
| 3 Generadores por CLI | `cargo`, `create-tauri-app` y plantillas propias | Igual | Igual |
| 4 Pruebas rápidas y por paquete | Rust y web sí; Android pide emulador | Sí; el puesto se prueba sin ventana (6.1) | Casi todo exige navegador |
| 5 Monorepo con límites por carpeta | Sí, con una carpeta más | Sí | Sí |
| 6 Contratos generables | OpenAPI y tipos del puente, en dos aplicaciones | OpenAPI y tipos del puente, en una | OpenAPI y puente WebAssembly |
| 7 Lint extensible y mutation testing | clippy, semgrep, ESLint, cargo-mutants | Igual | Igual |
| 8 Adaptadores con mock | Sí | Sí | La impresión es difícil de simular |
| **Veredicto** | Funciona, pero triplica lo que una persona mantiene | **Recomendada** | Descartada para el puesto de caja |

**Recomendación: B** (ADR 0003 y 0004). El puesto de caja es lo único que de verdad necesita instalarse: guarda la numeración legal, imprime y trabaja sin internet. El celular del piloto hace cuatro cosas (panel, recibir, contar, y temperatura, alertas y SRA) y todas caben en una web instalable. Se pierde poder recibir y contar con el celular cuando no hay internet; esos días se hace en el puesto de caja, que ya tiene los datos. A cambio desaparecen la cadena de Android, sus firmas, su distribución y una tercera aplicación que probar. Las pantallas son las mismas, así que envolverlas después en una app nativa no obliga a rehacerlas.

**Qué me haría cambiar de opinión:**

1. El dueño dice que el almacén necesita contar con el celular sin internet (P-18): se envuelve la misma web en una app Android. Es una spec, no un rediseño.
2. La PC de la botica no mueve bien el programa (prueba con equipo real, RNF-11): se cambia la cáscara por Electron, más pesada pero con navegador propio. Lo permite que `puesto-nucleo` no dependa de Tauri.
3. El lector de códigos del navegador falla en los celulares de la botica: primero la biblioteca de respaldo; si tampoco, app nativa.

Descartadas sin tabla: Flutter y React Native (obligan a una segunda interfaz) y pantallas escritas en Rust (pocos componentes y ejemplos).

## 3. Arquitectura elegida

### 3.1 Componentes y dónde corre cada uno

| Pieza | Dónde corre | Qué hace | Con qué |
|---|---|---|---|
| `nucleo` | Dentro del servidor y del puesto de caja | Las reglas, una sola vez: importes, IGV, redondeo, FEFO, vencimiento, vigencia de receta, umbrales, plazos. No toca base de datos, red ni reloj | Rust puro |
| `servidor` | VPS | Un solo programa: API y tareas de fondo | Axum (servidor web), Tokio (motor de tareas simultáneas) y SQLx (acceso a la base, con cada consulta comprobada al compilar) |
| Base central | VPS | Datos de todas las empresas, aislados por fila | PostgreSQL 18 |
| Puerta de entrada | VPS | HTTPS y archivos de la web | Caddy |
| Puesto de caja | PC con Windows | Pantallas, base local, cola de envío, sincronización e impresión | Tauri 2, React, SQLite |
| Web | Navegador de PC o celular | Panel del propietario y del contador, consola del operador y tareas de celular | React, instalable |
| Archivos | Otro proveedor | XML, respuestas, recetas escaneadas y respaldos | Almacenamiento de objetos compatible con S3 |
| PSE, correo, avisos | Externos | Comprobantes y notificaciones | Detrás de puertos |

Un *puerto* es una interfaz detrás de la cual va un servicio externo; cada uno tiene una versión simulada, y la aplicación arranca con las simuladas si no hay credenciales. *Aislados por fila* quiere decir que PostgreSQL mismo rechaza las filas de otra empresa, aunque el programa se equivoque (ADR 0002). Un *contenedor* es un programa empaquetado con todo lo que necesita; *Compose* es el archivo que dice cuáles se levantan.

Frente al plan previo hay menos piezas: las tareas de fondo corren dentro del mismo programa (se separan con un parámetro de arranque cuando haga falta) y en el VPS hay tres contenedores: Caddy, `servidor` y PostgreSQL (ADR 0001).

**Acceso.** La web usa sesión con contraseña y, para propietario y operador, un segundo factor. El puesto de caja se identifica con una credencial del equipo y cada persona con su PIN, que se puede verificar sin internet. La aprobación del QF pide su PIN cada vez (RNF-14).

### 3.2 Límites entre módulos

| Carpeta | Esquema propio en la base | Contiene | Módulos de 1.2 |
|---|---|---|---|
| `mod-plataforma` | `plataforma` | Empresas, locales, equipos, reglas con vigencia, soporte, tareas, exportación y eliminación | M-01, M-05, M-20, M-24, M-33, M-34 |
| `mod-identidad` | `identidad` | Usuarios, permisos, turno del QF, bitácora | M-02, M-03, M-13 (turno) |
| `mod-catalogo` | `catalogo` | Productos, presentaciones, clasificación, precios, importación | M-15, M-17, M-26, M-30, M-35 |
| `mod-inventario` | `inventario` | Compras, partidas, movimientos, conteo, bajas, rastreo | M-06, M-07, M-08, M-21, M-27, M-29 |
| `mod-venta` | `venta` | Venta, receta, turno de caja, devoluciones | M-09, M-12, M-13, M-14, M-25, M-28, M-31 |
| `mod-comprobantes` | `comprobantes` | Series, comprobantes, envíos, notas, consulta pública | M-10, M-11, M-19 |
| `mod-cumplimiento` | `cumplimiento` | Precios a DIGEMID, temperatura, libro de ocurrencias, expedientes, avisos, inspección | M-03 (libro), M-16, M-18, M-22, M-23, M-32 |
| `mod-sincronizacion` | `sincronizacion` | Recepción de operaciones, registro de cambios, estado de equipos | M-04 |

Un *esquema* es una carpeta de tablas dentro de la base. Una *transacción* es un grupo de cambios que se guarda entero o no se guarda. Reglas de frontera:

- `nucleo` no depende de nada que lea o escriba. Por eso sus pruebas duran milisegundos y el mutation testing se concentra allí.
- Un módulo solo escribe SQL sobre su esquema. Lo demás lo pide a la interfaz pública de otro módulo.
- Una venta toca varios módulos en **una** transacción, que el llamador abre y pasa.
- Solo `bd` conoce la conexión. Los módulos reciben una transacción que ya tiene la empresa fijada.
- La cáscara de Tauri no contiene lógica: delega en `puesto-nucleo`.

### 3.3 Una venta, con y sin internet

El recorrido es el mismo. El internet solo decide cuándo ocurren los pasos 4 a 6.

1. **Armar.** El puesto calcula con `nucleo` y sus datos locales: importes, partida por FEFO y bloqueos (vencido, inmovilizado, sin condición de venta, receta sin aprobar).
2. **Cobrar.** Una sola transacción local guarda la operación entera: venta, pagos, salidas por partida y comprobante con el número siguiente de su serie. Queda en la cola de envío. O se guarda todo, o nada.
3. **Imprimir** boleta y rótulo.
4. **Enviar.** Con internet, en segundos. El servidor comprueba el equipo, descarta el reenvío por su código único, vuelve a aplicar las reglas con sus datos y responde: aceptada, aceptada con observación o rechazada. En la misma transacción anota el número de cambio y la tarea de envío al PSE.
5. **PSE.** Una tarea de fondo envía el comprobante, guarda la respuesta y reintenta con esperas crecientes. El plazo que queda es visible.
6. **Descargar.** El puesto pide los cambios posteriores a su último número: precios, inmovilizaciones, usuarios, saldos.

**Sin internet** los pasos 1 a 3 no cambian. La cola crece, la cabecera muestra "sin conexión · N por enviar" sin interrumpir (regla 6 del estilo), y hay aviso a las 24 horas y urgente a las 48. Al volver, la cola se vacía en orden.

**Una sola puerta de escritura.** Todo hecho entra como operación, venga de un puesto o de la web. El servidor guarda primero la operación tal como llegó y después la aplica. Así un envío dañado se aparta sin frenar a los demás, una nota de crédito que llega antes que su boleta espera a su antecedente, y existe una sola ruta que probar (ADR 0005).

Tres detalles que la spec 002 debe probar:

- **Saldo en el puesto.** Es el último saldo que confirmó el servidor más las operaciones propias aún sin confirmar. No viaja el kardex entero.
- **Numeración corrida por equipo.** Cada equipo numera sus operaciones. El servidor sabe cuál le falta, lo muestra como envíos pendientes (PL-10) y detecta un equipo que retrocede o se duplica.
- **Número de cambio.** El servidor numera los cambios por empresa con un contador que se toma al final de cada transacción. Con una secuencia corriente, un lector perdió más de la mitad de los cambios; con el contador, ninguno (8.2, filas 1 a 3).

### 3.4 Mapa de carpetas y rol dueño

Los límites de carpeta son los de los hooks: un rol no escribe fuera de las suyas.

```
boticas/
├── Cargo.toml · rust-toolchain.toml · clippy.toml · deny.toml    devops (las reglas las decide el arquitecto)
├── crates/
│   ├── nucleo/src/               backend (Opus)        reglas puras
│   ├── contratos/src/            arquitecto            tipos de la API y de las operaciones
│   ├── bd/src/                   backend               único dueño de la conexión: con_empresa()
│   ├── bd/migraciones/           backend               con revisión del arquitecto
│   ├── puertos/src/              arquitecto            interfaces: PSE, archivos, avisos, reloj, impresora
│   ├── adaptadores/src/          backend               versión real y simulada de cada puerto
│   ├── mod-*/src/                backend               un módulo por carpeta (3.2)
│   ├── servidor/src/             backend               arranque, rutas y tareas
│   ├── puesto-nucleo/src/        backend               base local, cola, sincronización, impresión
│   ├── puesto-sim/src/           backend               puesto sin ventana, para pruebas
│   └── */tests/                  tester · adversario   (adversario_*.rs es del adversario)
├── apps/
│   ├── puesto/src-tauri/         backend               cáscara: solo delega
│   ├── puesto/src/               frontend              pantallas del puesto de caja
│   ├── web/src/                  frontend              panel y celular
│   └── */src/**/*.test.tsx       tester
├── packages/
│   ├── api-cliente/              generado              nadie lo edita; el CI lo compara
│   ├── puente-puesto/            generado              tipos entre pantallas y puesto-nucleo
│   ├── ui/                       frontend              componentes de 05-estilo-ui.md
│   └── formato/                  frontend              único lugar que da formato a dinero y fechas
├── pruebas/
│   ├── sincronizacion/           tester · adversario   dos puestos y un servidor (spec 002)
│   ├── aislamiento/              tester · adversario   todas las tablas y accesos (RNF-03)
│   ├── oro/                      tester                casos de oro como datos
│   └── e2e/                      tester                recorridos en navegador
├── reglas/                       arquitecto            reglas de semgrep con sus pruebas
├── xtask/                        devops                generadores y verificadores
├── infra/                        devops                Compose, Caddy, respaldos, vigilancia
├── .github/workflows/            devops
├── .claude/                      arquitecto            agentes y hooks
└── docs/                         arquitecto            specs/NNN/holdout/: solo tester
```

En Rust lo habitual es escribir las pruebas dentro del archivo de código. Aquí se prohíbe (4, fila 11), porque el hook separa por ruta: las pruebas viven en `tests/` y usan solo la interfaz pública. `xtask` es un programa del propio repositorio: `cargo xtask nuevo-modulo`, `nueva-operacion`, `nueva-migracion` y `generar-contratos` crean el código repetitivo para que no lo escriba el modelo.

### 3.5 Piezas y versión base

Regla: no se fija como base una versión con menos de dos semanas, salvo una corrección sobre una línea ya asentada.

| Pieza | Versión base (publicada) | Nota |
|---|---|---|
| PostgreSQL | 18 (hoy 18.7) | La 19.0 existe; se espera a sus correcciones |
| Axum · SQLx | 0.8.9 (2026-04-14) · 0.9.1 (2026-11-18) | |
| Tokio | línea 1.53, publicada en julio (base 1.53.3, 2026-10-13) | La 1.55.0 salió hace 2 días |
| Tauri · actualizador | 2.13.0 (2026-11-28) · 2.14.1 | La 2.13.1 tiene 10 días; Tauri 3 está en alfa |
| rusqlite (SQLite) | 0.43.0 (2026-11-15) | La 0.44.0 tiene 12 días |
| utoipa (OpenAPI) · ts-rs (tipos del puente) | 6.0.0 (2026-09-22) · 12.0.1 (2026-01-31) | `tauri-specta` para Tauri 2 sigue en versión candidata: no se usa |
| jiff · jiff-sqlx | 1.0.3 (2026-11-24) · 1.0.0 (2026-11-15) | Fechas y hora de Lima. Reemplaza a chrono, declarado sin mantenimiento el 2026-09-14 (RUSTSEC-2026-0543) |
| argon2 · totp-rs | 0.6.0 · 6.0.0 | Contraseñas, PIN y segundo factor |
| object_store | 0.14.2 (2026-09-15) | Archivos; trae versión en disco y en memoria para pruebas. Arrastra `chrono`: se decide en la primera spec que guarde archivos |
| React · Vite · Vitest | 19.3.1 · 8.4.2 · 5.1.2 | |
| TypeScript | 6.0.3 (2026-04-16) | La 7 no: `typescript-eslint` 8.77 declara soporte solo hasta 6.0 |
| orval (cliente desde OpenAPI) | 8.52.0 (2026-12-05) | Genera también los simuladores para las pruebas de pantallas |
| Caddy · gitleaks · semgrep | 2.11 · 8.30.1 · 1.188 | Las reglas de semgrep son locales: no necesita red (probado con la 1.190) |

## 4. Convenciones críticas

Cada una tiene un mecanismo que la hace cumplir. "Comprobado" remite a 8.2; el resto se monta en la spec 001. *clippy* es el revisor de errores de Rust, al que se le agregan prohibiciones propias. *semgrep* busca patrones prohibidos en el texto del código. El *catálogo* es la lista que PostgreSQL lleva de sus propias tablas, columnas y permisos. Un *crate* es un paquete de Rust. Un *punto básico* es la centésima parte de 1%: el 18% son 1,800.

| N.º | Convención | Mecanismo automático | Dónde falla |
|---|---|---|---|
| 1 | **Dinero:** entero de céntimos con tipo propio (`Centimos`). Tasas en puntos básicos. Redondeos solo en `nucleo`. Nunca coma flotante | clippy prohíbe `f32`, `f64` y su aritmética (comprobado). Prueba que recorre el catálogo de la base y rechaza columnas `real`, `double` o `numeric` sin escala (comprobado). Tablas SQLite en modo estricto (comprobado). En TypeScript, tipo de marca (un número que no se deja mezclar con otros) y regla que prohíbe `parseFloat` y `toFixed` fuera de `packages/formato` (comprobado con semgrep) | CI nivel 1 |
| 2 | **Cantidades:** enteros en unidad mínima con tipo propio (`Unidades`). Caja y blíster se convierten solo por la presentación | El tipo no se mezcla con `Centimos` (compilador). Restricción en la base. Una equivalencia ya usada no se edita (permisos, fila 5) | Compilación y CI nivel 1 |
| 3 | **Hora:** instantes en hora universal (UTC). Cada operación lleva la hora del equipo, su desfase medido y un contador local. Fechas de negocio y plazos, en día de Lima con tipo propio (`FechaLima`). El reloj se inyecta | clippy prohíbe leer el reloj fuera del módulo `reloj` (comprobado). Regla que prohíbe `now()` en el SQL de los módulos y `new Date()` en pantallas. La suite corre con dos zonas horarias y debe dar lo mismo | CI nivel 1 |
| 4 | **Aislamiento por empresa:** toda tabla de empresa lleva `empresa_id` y seguridad por filas forzada. La aplicación entra con un rol sin privilegios y fija la empresa dentro de cada transacción, con `con_empresa()` | La conexión es privada del crate `bd` y clippy prohíbe nombrar su tipo fuera (comprobado). Prueba del catálogo: toda tabla con `empresa_id` tiene la seguridad activada, forzada y con política (comprobado); las excepciones van en una lista escrita. Sin empresa fijada se ven 0 filas (comprobado) | CI nivel 1; ataque completo en nivel 2 |
| 5 | **Hechos que solo se agregan:** el rol de la aplicación tiene solo lectura e inserción sobre las tablas de hechos. El estado que cambia va en otra tabla, reconstruible. Los libros encadenan una huella del asiento anterior | Cada tabla se declara hecho o maestro; la prueba del catálogo falla si un hecho admite `UPDATE`, `DELETE` o `TRUNCATE` (comprobado). Las migraciones usan otro rol | CI nivel 1 |
| 6 | **Código único de operación:** lo genera el equipo. Único por empresa. Se guarda la huella del contenido: reenvío igual, misma respuesta; mismo código con otro contenido, se aparta | Restricción de unicidad. El tipo `Operacion` lo exige. Una prueba envía dos veces cada tipo de operación; agregar un tipo sin cubrirlo no compila | Compilación y CI nivel 2 |
| 7 | **Numeración por serie:** la serie es de un solo puesto de caja. El número se toma en la misma transacción local que la venta. El servidor nunca renumera. Un equipo de reemplazo recibe serie nueva | Unicidad de serie y número en el puesto y en el servidor. Una única función asigna números. Prueba que mata el proceso en cada paso. Alarma por hueco, repetido o retroceso | CI nivel 2 |
| 8 | **Secretos y datos personales en registros:** viajan en tipos `Secreto` y `DatoPersonal`, que al imprimirse muestran `***` | gitleaks en cada push. clippy prohíbe `println!` y `dbg!`. Prueba del canario: se siembran un PIN, una clave del PSE y un nombre de paciente, y se buscan en registros, errores y archivos exportados | CI nivel 1 y 2 |
| 9 | **Contratos entre Rust y TypeScript:** los tipos nacen en `contratos`. De ahí salen el OpenAPI, el cliente y los tipos del puente | El CI regenera y falla si hay diferencia. Las pantallas no pueden llamar a la red ni al puente fuera del cliente generado (regla de ESLint) | Compilación y CI nivel 1 |
| 10 | **Módulos que no leen tablas ajenas:** un esquema por módulo | `cargo xtask verificar-limites`: revisa las dependencias permitidas entre carpetas y que el SQL de cada módulo solo nombre su esquema. Es una revisión de texto | CI nivel 1 |
| 11 | **Pruebas fuera del código de producción** | semgrep rechaza `#[cfg(test)]` dentro de `src/` (comprobado). Hook por ruta según el rol | Al instante y CI nivel 1 |
| 12 | **Integraciones simuladas por defecto** | Prueba que arranca el servidor sin ninguna credencial externa | CI nivel 1 |

Dos avisos. clippy no reconoce un alias de tipo: hay que listar `Pool` y `PgPool`. Y un `clippy.toml` dentro de una carpeta reemplaza al general, así que la excepción de `bd` debe repetir las demás reglas.

**Por qué céntimos enteros y no una biblioteca de decimales** (ADR 0006). SQLite no tiene decimal exacto: una columna declarada `NUMERIC(12,2)` sumó 0.1 + 0.2 = 0.30000000000000004, y un decimal guardado como texto se suma como flotante (comprobado). El entero se comporta igual en PostgreSQL, SQLite, Rust, JSON y TypeScript. El costo por unidad mínima, que necesita más precisión, usa un segundo tipo de escala fija que define la spec de M-08.

## 5. Despliegue con US$ 50 al mes

### 5.1 Cuánto necesita una botica

| Dato | Cálculo | Resultado |
|---|---|---|
| Ventas | 150 al día (S-06) | 55,000 al año |
| Ritmo en hora punta | 150 en 12 h, por 10 (RNF-16) | 0.035 ventas por segundo |
| Capacidad medida | 8.2, fila 3 | De 86 a 2,050 por segundo y por empresa |
| Base de datos | Supuesto: 10 filas de 2 KB por venta | Cerca de 1 GB al año |
| Comprobantes | 12 KB cada uno (cifra del plan previo, sin validar) | 0.7 GB al año |
| Recetas escaneadas | Supuesto: 30 al día de 300 KB | 3.3 GB al año |
| Memoria del `servidor` en reposo | Medido en un servidor de muestra | 14 MB |

La carga es miles de veces menor que la capacidad. El tamaño del VPS lo fijan la memoria de PostgreSQL y el espacio para restaurar, no las ventas. El plan previo pedía 4 vCPU y 8 GB: eso es para cientos de boticas, no para una.

### 5.2 Presupuesto por renglón

Solo hay extractos de comparadores (4 vCPU y 8 GB: US$ 40 en Vultr, US$ 48 en DigitalOcean). Por eso cada cifra es un **tope por reconfirmar**, no un precio. El tope de producción es la mitad del extracto más caro.

| Renglón | Qué se contrata | Tope (US$ al mes) | Si el precio real lo supera |
|---|---|---|---|
| Producción | VPS de 2 vCPU, 4 GB y 80 GB, proveedor A | 24 | Bajar a 1 vCPU y 2 GB: la carga lo permite |
| Copia diaria de la máquina | Imagen automática del VPS, proveedor A | 5 | Prescindir: ya hay respaldo continuo fuera |
| Pruebas, ensayo y vigía | VPS mínimo de 1 vCPU y 1 a 2 GB, proveedor B | 7 | Encenderlo solo por horas |
| Archivos y respaldos | Almacenamiento de objetos, hasta 50 GB, proveedor B | 3 | - |
| Dominio | Un dominio; DNS gratuito | 2 | - |
| Segunda vigilancia y correo de avisos | Planes gratuitos | 0 | Avisar solo desde el vigía |
| CI | Minutos gratuitos del repositorio | 0 | 6.2 |
| **Suma de topes** | | **41** | |
| **Holgura** | | **9** | |

Quedan fuera de los US$ 50, además del PSE y los agentes (D-06): el certificado de firma de Windows (6.3) y una cuenta de tienda si algún día se publica la app.

### 5.3 Respaldo y restauración

- **Base de datos** (ADR 0010). PostgreSQL archiva sus cambios cada 5 minutos, más una copia completa semanal y una diferencial diaria. Todo sale cifrado desde el VPS hacia el proveedor B y se conserva 30 días. Pérdida máxima esperada: 5 minutos más la subida, dentro de los 15 de RNF-04. Un archivo de cambios casi vacío pesó 28 KB comprimido (comprobado): unos 8 MB al día. Herramienta propuesta: pgBackRest; alternativa, WAL-G (supuesto 7 de 8.3).
- **Archivos.** Se guardan en el proveedor B con historial de versiones, y cada noche se copian al disco del VPS. Todo dato queda en dos proveedores.
- **Claves.** La clave de los respaldos y las credenciales del PSE se guardan fuera de ambos proveedores. Un respaldo que no se puede descifrar no existe.
- **Ensayo mensual.** Un guion restaura el último respaldo en el VPS de pruebas, verifica (conteos, última operación, saldo igual a suma de movimientos, cadena de los libros), mide el tiempo, anota el resultado y **borra los datos restaurados**. Si no corre en 35 días, salta una alarma.
- **Época del servidor.** Tras restaurar, el servidor cambia un número de época. El puesto que lo nota reenvía lo que el servidor ya no tiene y descarga todo de nuevo (ataque de M-04). Para eso conserva 30 días sus operaciones ya enviadas.

### 5.4 Ambiente de pruebas y vigilancia

El VPS de pruebas está en **otro proveedor** y cumple tres funciones:

1. Ambiente de pruebas, con el mismo Compose, el PSE en modo de pruebas y el ensayo de cada actualización de puestos (PL-07).
2. Destino del ensayo de restauración.
3. Vigía. Uptime Kuma 2.5 consulta a producción cada minuto y avisa a los 2 fallos; así cumple los 5 minutos de RNF-15. También espera un latido del respaldo y de la revisión nocturna, y avisa si falta.

Un servicio gratuito externo vigila al vigía. Las alertas de negocio las emite la propia aplicación: comprobantes cerca de su plazo, puestos sin sincronizar (PL-10) y diferencias de saldo (RNF-12). Los registros de errores se quedan en el VPS; en el piloto no se envían a terceros, porque un error puede arrastrar un dato personal.

### 5.5 Cuándo crecer

| Señal | Qué se hace |
|---|---|
| Memoria sobre 70% o CPU sobre 60% durante una semana | Subir el VPS a 4 vCPU y 8 GB (US$ 40 a 48 en los extractos) |
| Disco sobre 60% | Ampliar el disco |
| Primera botica que paga | Vigilancia de pago y certificado de firma de Windows |
| Unas 20 boticas, o un ensayo de restauración de más de 2 horas | PostgreSQL en su propio VPS con réplica |
| Más de un `servidor` | Separar las tareas de fondo con el parámetro de arranque |

### 5.6 Datos fuera del Perú

São Paulo, Santiago o Miami son todos flujo transfronterizo de datos de salud. Cada botica debe comunicarlo, y el contrato debe nombrar a los subcontratados (P-14). Con este diseño son dos, A y B, y el ensayo mensual deja datos descifrados en B durante una hora: debe constar. La latencia no decide, porque el puesto vende desde su base local; se medirá desde Lima en la spec 001. No hay precios verificados de alojamiento en el Perú.

## 6. Pruebas y CI

### 6.1 Herramientas

| Necesidad | Herramienta | Cómo se usa |
|---|---|---|
| Pruebas por paquete en Rust | cargo-nextest 0.9.152 | `cargo nextest run -p mod-inventario`: corre solo el paquete tocado |
| Propiedades | proptest 1.12 | Miles de casos al azar: redondeos, reenvíos, desorden |
| Base de datos real | `sqlx::test` con PostgreSQL 18; SQLite real en el puesto | Cada prueba recibe una base nueva con las migraciones. No se simula la base |
| Cobertura | cargo-llvm-cov 0.9.4 | Umbral en `nucleo` (propuesto: 90% de líneas) |
| Mutation testing | cargo-mutants 27.1 | Solo `nucleo`, sobre lo que cambió la spec (ajuste 5) |
| Reglas propias | clippy con `clippy.toml`; semgrep; prueba del catálogo | clippy para lo que depende del tipo, semgrep para patrones de texto, el catálogo para la base ya migrada |
| Dependencias | cargo-deny 0.22 | Licencias, avisos de seguridad y paquetes vetados |
| Secretos | gitleaks 8.30 | Antes del commit y en CI |
| TypeScript | `tsc` estricto, ESLint 10 con typescript-eslint, eslint-plugin-boundaries 7.4, Vitest 5.1 | Tipos, límites entre carpetas y pruebas por paquete |
| De punta a punta, web | Playwright 1.65 | Navegador real contra el servidor en Compose |
| De punta a punta, puesto | Playwright contra `puesto-sim` | Las pantallas reales con Rust y SQLite reales, sin ventana. Chromium es de la misma familia que el motor de Windows |
| Sincronización (spec 002) | Dos `puesto-sim`, un servidor y un transporte de prueba | El transporte corta, duplica y desordena de forma repetible; el proceso se mata en cada paso |
| Humo en Windows | tauri-driver 2.2 | Instalar, vender e imprimir a archivo |

### 6.2 Nivel 1 en 8 minutos o menos

Medido en una máquina de 4 núcleos, sin caché: un servidor de muestra con Axum, SQLx, Tokio, utoipa y Argon2 (294 paquetes), más `nucleo` y el núcleo del puesto, compiló en 66 s; clippy tomó 32 s y las pruebas 1 s. Una cáscara mínima de Tauri sumó 86 s. Un ejecutor gratuito de CI es más lento; estimo de dos a tres veces (supuesto). Aun así, compilar y revisar en frío rondaría los 5 minutos, y con caché bastante menos: la meta de 8 es alcanzable, y la spec 001 la mide.

| Medida | Efecto |
|---|---|
| Nivel 1 solo en Linux; la cáscara de Tauri pasa al nivel 2 | Quita los 86 s y las bibliotecas gráficas |
| Caché de compilación atada a `Cargo.lock` | En caliente se recompila solo lo propio |
| Sin información de depuración en CI | Usado en la medición |
| SQLx en modo sin conexión (`.sqlx/` en el repositorio) | SQLx comprueba cada consulta contra la base al compilar; con sus respuestas guardadas, compilar no necesita base de datos |
| Un trabajo de Rust y otro de TypeScript, en paralelo | El más lento manda |
| Filtros por ruta | Documentación no dispara nada; un cambio solo de pantallas no compila Rust |
| Cobertura solo de `nucleo` | Segundos |

| Nivel | Qué corre | Dónde |
|---|---|---|
| 1 · cada push | clippy, semgrep, gitleaks, cargo-deny, compilación, pruebas de `nucleo` y del paquete tocado, prueba del catálogo, cobertura de `nucleo`, tipos y pruebas de TypeScript, contratos sin diferencias | Linux |
| 2 · pull request y `main` | Suite completa con PostgreSQL, aislamiento, sincronización, casos de oro, escenarios ocultos, E2E, compilación de la cáscara y del núcleo del puesto para Windows | Linux |
| 2 · mutantes | cargo-mutants sobre `nucleo` | Linux, solo specs A |
| Nocturno y publicación | Instalador, pruebas del núcleo del puesto y humo | Windows |

Si la spec 001 mide más de 8 minutos, sale primero la cobertura y después las pruebas del paquete tocado.

### 6.3 Qué necesita Windows

- **Un ejecutor Windows** para el instalador. Compilar para Windows desde Linux sí alcanza para vigilar a diario el núcleo del puesto: tomó 11 s (comprobado), pero no sustituye al instalador. Los minutos de Windows suelen contar doble (por reconfirmar): por eso van de noche y al publicar.
- **Dos firmas.** La del actualizador de Tauri es gratuita y obligatoria; su clave privada vive fuera del repositorio. La de Windows evita la advertencia al instalar y cuesta por año: el piloto se instala en persona y sin ella.
- **Motor web.** El instalador lleva el de Windows (WebView2) para instalar sin internet. Falta validarlo en la PC real.
- **Ticketera.** Se le envían órdenes ESC/POS, el lenguaje común de las impresoras térmicas. La biblioteca `escpos` es pequeña (86,000 descargas): va detrás del puerto de impresora y se prueba con la ticketera de la botica (P-18).
- **Base local.** SQLite con escritura confirmada en disco antes de imprimir, por los cortes de luz.
- **Volver atrás (PL-07).** Se conserva el instalador anterior, y cada cambio de la base local debe funcionar con la versión previa del programa.
- **Cifrado de la base local.** El plan previo lo daba por hecho. Con inicio de sesión automático de Windows, la clave queda al alcance de quien robe la PC. Decisión: el puesto guarda lo mínimo y se da de baja desde el panel; el cifrado se evalúa en la spec de M-14.

## 7. Respuesta a lo abierto

| N.º | Decisión técnica | Queda como pregunta |
|---|---|---|
| R-01 | El conteo sobre una partida inmovilizada registra la diferencia y deja el ajuste en espera del QF. La baja de mercadería autorizada por el QF es la única salida permitida | QF: confirmar (`pendiente QF`). Recomiendo aceptarlo |
| R-02 | "Vencido" es un estado calculado con la fecha de Lima, no un movimiento. La zona de bajas es una vista. El movimiento nace con el acta | P-09 sigue abierta: último día vendible |
| R-03 | La bitácora guarda un identificador opaco de la persona, nunca su nombre, documento ni datos de salud. Eliminar es borrar la fila de la persona y sus imágenes; el acto queda registrado. En respaldos e historial de archivos desaparece al vencer su conservación (35 días) | Abogado (P-14): ¿vale ese plazo? Recomiendo documentarlo en el contrato |
| R-04 | La forma de redondear el IGV es una regla con vigencia. `nucleo` implementa las dos y hay un caso de oro por cada una | Contador (P-04), con el ejemplo de 100 líneas. Recomiendo adoptar la que acepte el PSE en pruebas. La spec de M-09 no empieza sin esto |
| R-05 | Aceptada con observación y aviso al propietario y al DT. Nunca se rechaza. Al conectar, el puesto baja primero usuarios y reglas | QF o DIRIS (P-11) |
| C-01 | 48 horas es la meta de diseño y de prueba, a 10 veces el ritmo. El límite real es el disco y el plazo legal de cada comprobante. PL-06 es otro asunto | - |
| C-02 | Servidor: pérdida de hasta 15 minutos y restauración en 4 horas, ensayada. Puesto: lo no enviado vive solo en ese disco. Se reduce con envío inmediato, escritura confirmada y contador visible | Usuario y dueño: ¿se acepta ese riesgo? Recomiendo aceptarlo; una copia de la cola en USB se puede agregar después |
| C-05 | Rige S-04: el QF aprueba solo en un puesto de caja. La web no recibe recetas | - |
| C-06 | El saldo es siempre la suma de movimientos. El conteo no lo pisa: fija un instante. El ajuste es un movimiento por la diferencia calculada a ese instante y nace al autorizarse. El acta no se cierra hasta que todo puesto haya sincronizado más allá del instante, o el propietario la cierre con observación. Coincide con CO-09 | Dueño: validar CO-09 |
| C-07 | Con conexión, envío en segundos. Sin conexión, al reconectar. Las alarmas siguen el plazo legal de cada tipo de comprobante, que es una regla con vigencia | - |
| C-08 | Resuelto en 5.2: 41 de topes y 9 de holgura | Usuario: aprobar los topes |

## 8. Qué cambia frente al plan previo

### 8.1 Cambios

| Tema | Plan previo | Ahora | Por qué |
|---|---|---|---|
| Celular | App Android con Tauri | Web instalable; app nativa cuando un dato lo pida | Una cadena y una aplicación menos para una sola persona |
| Dinero | Biblioteca de decimales | Céntimos enteros con tipo propio | SQLite no guarda decimales exactos (comprobado) |
| Tareas de fondo | Apalis 1.5 y un proceso aparte | Tabla propia dentro del mismo programa | Apalis 1.0 salió el 2026-10-12 y lleva cinco versiones menores en diez semanas; la 1.5.0 tiene 3 días. La cola de envíos ya es una tabla del dominio. Comprobado: 20,000 tareas, 16 trabajadores, ninguna repetida |
| Servidor | 4 vCPU y 8 GB, US$ 40 a 48, más pruebas | 2 vCPU y 4 GB, más un VPS mínimo en otro proveedor | Una botica usa una fracción ínfima; así cabe en US$ 50 |
| Número de cambio | "En orden de confirmación", sin decir cómo | Contador por empresa tomado al final de la transacción | Comprobado: 0 cambios perdidos y sin cuello de botella |
| Escritura de hechos | Tablas por entidad | Además, registro de operaciones recibidas y una sola puerta | Aparta lo dañado, ordena lo que llega desordenado y permite reconstruir |
| Puesto de caja | Lógica dentro de Tauri | `puesto-nucleo` sin Tauri, más `puesto-sim` | Se prueba sin ventana y cambiar de cáscara cuesta poco |
| Tipos del puente | Sin definir | ts-rs | `tauri-specta` no tiene versión estable para Tauri 2 |
| Versiones | Las últimas | Con dos semanas o más; TypeScript 6 | Tokio 1.55.0 tenía 2 días; el lint aún no admite TypeScript 7 |
| Tablas partidas por mes | Desde el inicio | Se posponen | Eran para 16 millones de ventas al año; una botica hace 55,000 |
| Base local cifrada | Dada por hecha | Supuesto por validar | Con inicio de sesión automático protege poco |
| Varios locales | Modelo completo | Solo la columna `local_id` | No se construye lo que el piloto no usa |
| Fases | Seis | El orden de 1.4 | Sin cambio de fondo |

Se mantiene: una aplicación por módulos, PostgreSQL compartido con seguridad por filas, sincronización propia por operaciones, serie por puesto, PSE detrás de un puerto, Caddy y Compose.

### 8.2 Comprobado hoy

| N.º | Prueba | Resultado |
|---|---|---|
| 1 | Numerar cambios con una secuencia corriente; 8 escritores y un lector que pide "los posteriores a mi último número" | El lector perdió 4,758 de 8,558 cambios |
| 2 | Contador por empresa tomado al final de la transacción | 0 perdidos de 8,389. Con 20% de transacciones abortadas: 0 perdidos y 0 huecos |
| 3 | Ritmo con 16 conexiones y 4 inserciones por transacción. El disco de prueba confirma en 0.04 ms, más rápido que un VPS | Sin contador, 7,680 por segundo. Con contador: 2,050 en una empresa y 7,000 entre 50. Simulando 2 ms de disco: 327 por empresa. Contador tomado al inicio con 10 ms de trabajo: 86. Variante con disparador diferido: 2,840, sin filas sin número |
| 4 | Seguridad por filas con un rol sin privilegios | Sin empresa fijada, 0 filas. Insertar una fila de otra empresa: rechazado. La empresa fijada no sobrevive a la transacción en la misma conexión. La consulta al catálogo delata la tabla sin protección |
| 5 | Hechos con permiso solo de lectura e inserción | `UPDATE`, `DELETE` y `TRUNCATE`: permiso denegado |
| 6 | Cola propia con `FOR UPDATE SKIP LOCKED`, 20,000 tareas y 16 trabajadores | Ninguna tomada dos veces; 1,236 por segundo |
| 7 | Decimales en SQLite | Texto y `NUMERIC(12,2)` se suman como flotante; enteros, exacto; la tabla estricta rechaza 1.5 |
| 8 | Reglas de clippy | Detecta `f64`, su aritmética, la lectura del reloj y el tipo de la conexión. El alias `PgPool` hay que listarlo aparte |
| 9 | semgrep 1.190 con reglas locales y sin red | Detecta `as f64`, `parseFloat`, `toFixed`, `new Date()` y, por expresión regular, `#[cfg(test)]`. 1.9 s |
| 10 | Compilación en frío, 4 núcleos | Servidor de muestra y núcleos: 66 s; clippy 32 s; pruebas 1 s. Cáscara de Tauri 2.13.0 con actualizador: 86 s y 439 paquetes |
| 11 | Núcleo del puesto, con SQLite, compilado para Windows desde Linux | 11 s; genera el ejecutable de pruebas, que no se ejecutó. Para Android, `nucleo` verifica en 3.5 s, pero SQLite exige el kit de Android (NDK) |
| 12 | Memoria y respaldo | Servidor de muestra en reposo: 14 MB. Archivo de cambios de 16 MB casi vacío: 28 KB comprimido |
| 13 | Registros de paquetes | `typescript-eslint` 8.77 admite TypeScript menor que 6.1. `openapi-typescript` 7.13 solo la 5. `tauri-specta` estable es de 2023 |

Lo de PostgreSQL se probó en la versión 16; el CI lo repetirá en la 18.

### 8.3 Supuestos por validar

| N.º | Supuesto | Dónde se valida |
|---|---|---|
| 1 | Todos los precios, los planes gratuitos de vigilancia y los minutos de CI | Antes de contratar, en la spec 001 |
| 2 | Tiempo de compilar e instalar en un ejecutor Windows, y su costo en minutos | Spec 001 |
| 3 | La PC de la botica (Windows 10 u 11, 4 GB) mueve el programa y su ticketera imprime | Prueba con equipo real, antes del paso 6 de 1.4 (P-18) |
| 4 | El lector de códigos del navegador funciona en los celulares de la botica | Spec de recepción y conteo |
| 5 | El PSE acepta comprobantes numerados y fechados por el puesto, y dice qué debe llevar la boleta impresa antes de la firma | Al elegir PSE (P-08) |
| 6 | Que el puesto detecte un equipo clonado, una copia restaurada y un cambio de reloj | Spec 002 |
| 7 | pgBackRest sigue mantenido (solo se vio la 2.50 empaquetada en Ubuntu 24.04) | Spec 001 |
| 8 | El ritmo medido se sostiene en el disco del VPS | Spec 002 |
| 9 | La latencia desde Lima es aceptable para la web | Spec 001 |
| 10 | 12 KB por comprobante y el tamaño de las recetas escaneadas | Primer mes del piloto |
