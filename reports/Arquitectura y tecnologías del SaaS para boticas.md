# Arquitectura y tecnologías del SaaS para boticas

> **Plan previo, reemplazado en parte.** Manda `docs/03-arquitectura.md`; los cambios y sus razones están en su sección 8. Este documento se conserva por la investigación de SUNAT, datos personales y modalidades de venta.

*Plan técnico, sin código. Corte: 22 de diciembre de 2026. Los códigos RF remiten al documento "Requerimientos de software para boticas Perú".*

## 1. Decisiones en una página

| Tema | Decisión propuesta | Por qué |
|---|---|---|
| Forma del producto | Un solo sistema, alquilado por mensualidad. La "venta" es el mismo sistema en un servidor exclusivo del cliente | Las normas cambian seguido: una copia vendida y sin mantenimiento queda ilegal en meses |
| Estilo de arquitectura | **Una sola aplicación dividida en módulos**, más un proceso de tareas de fondo. Sin microservicios | Menos piezas que operar en un VPS. Los módulos permiten separar después si hace falta |
| Backend | **Rust** con Axum, Tokio y SQLx | Tu elección. El beneficio principal está en la sección 2 |
| Base de datos | **PostgreSQL 18**, compartida entre boticas y aislada fila por fila | Un solo respaldo y una sola actualización para todos los clientes |
| Caja del mostrador | **App de Windows con Tauri 2** y base local SQLite | Tiene que vender sin internet (RF-055) e imprimir directo |
| Panel web | **React con TypeScript** | Para dueño, contador y administración, desde cualquier navegador |
| App móvil | **Tauri 2 para Android** primero, iOS después. Misma interfaz React y mismo núcleo en Rust | Un solo equipo y un solo código para web, caja y móvil |
| Comprobantes SUNAT | **Un proveedor autorizado (PSE) al inicio**, detrás de una pieza reemplazable. Emisión directa después | Las librerías Rust para SUNAT existen, pero son muy nuevas |
| Servidor | **Un VPS** con Docker Compose y Caddy, archivos y respaldos fuera del VPS | Alcanza de sobra para los primeros cientos de boticas |

**La idea central:** la caja no depende del servidor para vender. Si se cae el internet de la botica, o tu VPS, las boticas siguen vendiendo. Eso es lo que hace razonable empezar con un solo servidor.

## 2. ¿Es Rust una buena elección aquí?

Sí, pero no por la razón habitual. Por volumen no lo necesitas: cualquier lenguaje aguantaría esta carga (sección 8).

**Lo que sí te da:** las reglas del negocio (qué lote sale primero, qué venta se bloquea, cuándo vence una receta) se escriben **una sola vez** y corren igual en el servidor, en la caja sin internet y en el celular. Con PHP, Python o Java en el backend tendrías que escribirlas dos veces, y cada diferencia entre ambas sería una venta ilegal o un descuadre. TypeScript también permitiría compartirlas, pero Rust es más estricto y consume menos memoria del VPS.

**Lo que te cuesta:** se desarrolla más lento que en Node, PHP o Python, y es más difícil encontrar programadores. Por eso propongo Rust solo donde aporta (reglas, servidor, sincronización) y React para las pantallas.

**No recomiendo pantallas en Rust** (Leptos, Dioxus). Funcionan, pero hay menos componentes listos, menos ejemplos y menos gente que los conozca.

## 3. Vista general

```
   BOTICA (Perú)                              TU VPS
 ┌──────────────────────────┐         ┌───────────────────────────────┐
 │ Caja Windows (Tauri)     │         │ Caddy (HTTPS)                 │
 │  · pantallas React       │  HTTPS  │   │                           │
 │  · núcleo de reglas Rust │◄───────►│ API en Rust (Axum)            │
 │  · base local SQLite     │         │  · mismo núcleo de reglas     │
 │  · ticketera, lector     │         │   │                           │
 ├──────────────────────────┤         │ PostgreSQL                    │
 │ Celular Android (Tauri)  │◄───────►│   │                           │
 │  · dueño, almacén, QF    │         │ Tareas de fondo (Rust)        │
 └──────────────────────────┘         │  · SUNAT, avisos, reportes    │
 ┌──────────────────────────┐         └──────┬──────────────┬─────────┘
 │ Navegador: panel web     │◄───────►       │              │
 │ dueño, contador, tú      │          Proveedor PSE   Archivos y respaldos
 └──────────────────────────┘          └─► SUNAT       (otro proveedor)
```

### Módulos del backend

| Módulo | Qué contiene | RF |
|---|---|---|
| **Plataforma** | Boticas clientes, planes, cobros, soporte | Sección 11 |
| **Identidad** | Usuarios, roles, turnos del QF, auditoría | RF-007 a RF-013 |
| **Catálogo** | Productos, equivalencias, condición de venta | RF-014 a RF-024 |
| **Inventario** | Compras, lotes, kardex, bajas, canjes | RF-025 a RF-051 |
| **Venta** | Mostrador, receta, caja | RF-052 a RF-066, RF-075 a RF-079 |
| **Controlados** | Libro, saldo, balance trimestral | RF-067 a RF-074 |
| **Comprobantes** | Emisión, envíos, notas, bajas | RF-080 a RF-089 |
| **Cumplimiento** | Precios DIGEMID, temperatura, ocurrencias, inspección | RF-090 a RF-110 |
| **Sincronización** | Conversación entre cajas, celulares y servidor | RF-055 |

Regla de orden: ningún módulo lee las tablas de otro; se piden las cosas entre sí. Así se podrá separar uno sin rehacer el resto.

## 4. Cómo se separan los datos de cada botica

| Opción | Ventaja | Problema | Veredicto |
|---|---|---|---|
| **Una base compartida, cada fila marcada con su botica** | Una actualización y un respaldo para todos. Barata | Un error de programación podría mostrar datos ajenos | **Elegida**, con doble protección |
| Un esquema por botica | Separación más visible | Con 300 clientes, cada cambio se aplica 300 veces | No |
| Una base por botica | Máximo aislamiento | Costosa de operar | Solo para el cliente que **compra** |

**La doble protección:** además del filtro en el código, PostgreSQL rechaza por sí mismo cualquier fila de otra botica (se llama *Row-Level Security*). Condiciones para que funcione de verdad:

1. La aplicación entra a la base con un usuario sin privilegios de dueño, porque el dueño se salta esa regla. Además se activa la opción que obliga también al dueño (*FORCE*). Lo comprobé en PostgreSQL 16.
2. La botica activa se fija dentro de cada transacción, nunca en la conexión, porque las conexiones se reutilizan.
3. Una prueba automática recorre **todas** las tablas e intenta leer datos de otra botica. Si una tabla nueva no está protegida, no se publica.

Jerarquía: **empresa (RUC) → local → caja**. Aunque la primera versión sea para un solo local, se diseña así desde el inicio: agregarlo después obliga a tocar todo.

## 5. Venta sin internet y sincronización

Es la parte más difícil del proyecto y la que más conviene probar primero.

**Principio:** la caja nunca envía "el stock quedó en 7". Envía "salieron 3 unidades del lote X". Los movimientos de varias cajas se suman sin pisarse, y el kardex sale solo.

| Situación | Cómo se resuelve |
|---|---|
| Dos cajas sin internet venden la última unidad | El saldo queda negativo y se avisa para revisar. No se pierde ninguna venta |
| El mismo envío llega dos veces | Cada operación nace con un código único; la repetida se descarta |
| Numeración de comprobantes | **Cada caja tiene su propia serie.** Así dos cajas nunca generan el mismo número. Las series son de 4 caracteres y la factura empieza con F ([SUNAT](https://orientacion.sunat.gob.pe/3529-operatividad)) |
| Controlados con varias cajas | Solo una caja designada los vende sin internet. El número de asiento del libro lo asigna el servidor |
| Cambió un precio o una norma | La caja descarga el cambio con su fecha de vigencia (RF-003) y lo aplica aunque después se quede sin internet |
| Reloj de la PC mal configurado | Se compara con el servidor al conectar y se avisa. Importa por la receta de 3 días |
| Robo de la PC | La base local va cifrada y la caja se puede dar de baja desde el panel |

**Decisión:** construir la sincronización propia sobre ese principio, en vez de usar un producto como PowerSync o Electric. Ambos existen y están activos, pero mueven filas, y aquí lo que hay que validar son operaciones con reglas legales. Es más trabajo inicial a cambio de control.

## 6. App móvil

### Para quién es

| Usuario | Qué hace en el celular | Etapa |
|---|---|---|
| **Dueño** | Ventas del día, cierres, anulaciones, productos por agotarse (RF-129) | 1 |
| **Almacén** | Recibir compras y contar inventario escaneando con la cámara (RF-025, RF-044) | 1 |
| **QF** | Alertas, temperatura, reacciones adversas (RF-101, RF-108 a RF-110) | 1 |
| **Repartidor** | Entrega con firma del cliente (RF-121) | 2 |
| **Cliente final** | **No tendrá app** (decidido). Más adelante, WhatsApp y un catálogo web (RF-122, RF-123) | - |

**Ojo con las recetas:** la app **no** debe servir para que el QF apruebe recetas desde su casa. El director técnico debe permanecer en el local durante el horario ([DS 014-2011-SA, arts. 11 y 41](https://www.gob.pe/institucion/minsa/normas-legales/243288-014-2011-sa)). La aprobación se hace en la caja o en un celular dentro de la botica.

### Con qué se construye

| Opción | A favor | En contra |
|---|---|---|
| **Tauri 2** (elegida) | Reutiliza las pantallas React y el núcleo Rust. Tiene [lector de códigos con cámara](https://crates.io/crates/tauri-plugin-barcode-scanner) oficial | Más joven en móvil. Las notificaciones *push* dependen de un [complemento de la comunidad](https://crates.io/crates/tauri-plugin-notifications), activo pero no oficial |
| **Capacitor** (plan B) | Muy maduro, con [notificaciones oficiales](https://www.npmjs.com/package/@capacitor/push-notifications). Reutiliza las pantallas React | El núcleo Rust necesita un puente adicional |
| Flutter | La mejor experiencia móvil. [Se conecta con Rust](https://crates.io/crates/flutter_rust_bridge) | Otro lenguaje (Dart) y rehacer todas las pantallas |
| React Native (Expo) | Maduro y con mucha gente que lo conoce | Las pantallas no se comparten con la caja ni la web |

La decisión es reversible: si Tauri falla en celulares económicos, se pasa a Capacitor sin rehacer las pantallas. **iOS queda para después**: exige una Mac para compilar y una cuenta de desarrollador de pago.

## 7. Comprobantes electrónicos SUNAT

| Camino | Qué implica |
|---|---|
| **A. Proveedor autorizado (PSE)** | Tú envías los datos; el proveedor firma y envía a SUNAT en nombre de la botica. Pagas por su servicio |
| **B. Emisión directa** | Cada botica obtiene su [certificado digital](https://orientacion.sunat.gob.pe/04-certificado-digital), lo registra y pasa una [homologación](https://orientacion.sunat.gob.pe/13-condiciones-para-incorporarse-el-sistema-de-emision-electronica). Tú guardas las llaves de firma de todos tus clientes. No pagas por comprobante |

**Propuesta: empezar con A y dejar lista la puerta a B.** El sistema habla con una pieza genérica de "emisor"; cambiar de proveedor o pasar a emisión directa no toca el resto.

**Por qué no B desde ya.** Hay librerías Rust para SUNAT ([cpeforge](https://crates.io/crates/cpeforge), [greenter](https://crates.io/crates/greenter), [xhandler](https://crates.io/crates/xhandler), [sunat_cpe](https://crates.io/crates/sunat_cpe), [kembec](https://crates.io/crates/kembec-sunat-sdk)), todas con licencia libre. Pero aparecieron en el registro de Rust entre septiembre y diciembre de 2026 y ninguna llega a 300 descargas en su paquete principal. Son una buena noticia para el futuro, no una base para que tus clientes facturen mañana. La alternativa madura es [Greenter](https://packagist.org/packages/greenter/greenter), en PHP, que obligaría a sumar otro lenguaje al servidor.

**Qué preguntar a cada proveedor PSE** (no encontré precios públicos vigentes):

1. ¿Cobra por botica (RUC) o por comprobante? ¿Tiene tarifa para empresas de software?
2. ¿La botica necesita comprar su propio certificado?
3. ¿Acepta comprobantes ya numerados e impresos sin internet y enviados horas después?
4. ¿Tiene ambiente de pruebas y cuánto tiempo guarda los archivos?

La pregunta 3 es decisiva: sin eso no hay venta sin internet con boleta.

## 8. Servidor (VPS)

### Cuánto necesitas

Cálculo propio, suponiendo 150 ventas diarias por botica en 12 horas (supuesto por validar con dueños):

| Boticas | Ventas por día | Promedio por segundo | Pico estimado (10 veces) |
|---|---|---|---|
| 50 | 7,500 | 0.2 | 2 |
| 300 | 45,000 | 1 | 10 |
| 1,000 | 150,000 | 3.5 | 35 |

Es una carga baja para PostgreSQL y Rust. **Lo que crece son los archivos**: a unos 12 KB por comprobante, 100 boticas generan cerca de 5 GB al mes, y hay que conservarlos años (RF-133). Por eso van fuera del VPS.

### Punto de partida

| Pieza | Propuesta |
|---|---|
| Servidor principal | 4 vCPU, 8 GB de RAM, 160 GB de disco rápido, Linux |
| Servidor de pruebas | Uno pequeño y separado. Nunca probar en el de clientes |
| Archivos (XML, recetas escaneadas) | Almacenamiento compatible con S3, cifrado |
| Respaldos | En **otro proveedor** distinto al del VPS |

Como orden de magnitud, los extractos de comparadores muestran entre US$ 40 y US$ 48 al mes por 4 vCPU y 8 GB en Vultr y DigitalOcean ([comparador](https://getdeploying.com/reference/compute-prices)), y montos más altos en São Paulo ([listado](https://valebyte.com/en/vps/brazil/?provider=vultr)). No abrí esas páginas: reconfirma antes de contratar.

**Dónde ubicarlo:** São Paulo, Santiago o Miami son los candidatos. No encontré mediciones de demora hacia Lima; hay que medirla desde una conexión peruana. No es crítico, porque la caja responde desde su base local.

### Cómo se opera

- **Publicación:** cada versión se compila y prueba automáticamente en GitHub y llega al VPS como imagen lista. Volver a la anterior debe ser inmediato.
- **Respaldos:** copia continua de la base (se pierden minutos, no días) y **un ensayo de restauración cada mes**. Un respaldo no probado no cuenta.
- **Vigilancia:** un servicio externo que avise si el sistema cae, registro de errores y alerta de comprobantes sin enviar.
- **Cambios de base de datos:** siempre compatibles con la versión anterior de la caja, porque habrá boticas que tarden en actualizar.
- **Cuándo crecer:** primero mover PostgreSQL a su propio VPS con una réplica; después, varios servidores de API. La señal es uso sostenido de CPU o memoria sobre 60-70%, no el número de clientes.

### Obligación legal por alojar fuera del Perú

Las recetas son datos de salud. Según el [reglamento de datos personales (DS 016-2024-JUS)](https://cdn.www.gob.pe/uploads/document/file/7756037/6554453-reglamento-de-la-ley-n-29733.pdf), leído en su texto oficial:

- Enviar datos a un servidor en otro país **debe comunicarse a la autoridad** (art. 21.2). No hacerlo es infracción leve (art. 132): de [0.5 a 5 UIT](https://cdn.www.gob.pe/uploads/document/file/272360/Ley%20N%C2%BA%2029733.pdf.pdf), S/ 2,750 a S/ 27,500.
- Si ese país no tiene un nivel adecuado de protección, se usan cláusulas contractuales modelo (arts. 18 y 20).
- Tu contrato debe informar a quién subcontratas y garantizar la eliminación de los datos al terminar (arts. 28 y 29).

La obligación recae en cada botica, así que conviene entregarle ese trámite preparado al contratar. Hazlo revisar por un abogado.

## 9. Seguridad mínima desde el día uno

| Tema | Regla |
|---|---|
| Ingreso | Contraseña fuerte. En la caja, cambio rápido de usuario con PIN. Segundo factor para dueños y para ti |
| Aprobación del QF | Siempre con su propia credencial. Nunca hereda la sesión del técnico |
| Registros | Los libros, el kardex y la auditoría solo agregan. Corregir es otro asiento (RF-012) |
| Accesos a datos personales | Se registra quién vio qué y se guarda al menos 2 años (RF-013) |
| Recetas escaneadas | Cifradas, con acceso por rol y enlaces que caducan |
| Tu equipo de soporte | No entra a los datos de una botica sin su autorización, con tiempo límite y registro |
| Servidor | Solo expone HTTPS. La base de datos nunca es visible desde internet |

## 10. Alquilar y vender

| Modalidad | Cómo funciona | Cobro | Recomendación |
|---|---|---|---|
| **Alquiler (SaaS)** | Servidor compartido, siempre actualizado | Mensual o anual por local | **Producto principal** |
| **Venta con servidor exclusivo** | El mismo sistema en un VPS solo para ese cliente | Pago inicial más **mantenimiento anual obligatorio** | Para cadenas de varios locales |
| Licencia local de pago único | Se instala y ya no se actualiza | Una vez | **No al inicio** |

La licencia única existe en el mercado: competidores la publican entre S/ 850 y S/ 1,599. El problema es que cada cambio de DIGEMID o SUNAT te obliga a dar soporte gratis o a dejar al cliente con un sistema fuera de norma. Si un cliente rechaza la mensualidad, ofrece pago anual adelantado con descuento.

**Reglas para la venta:** se vende el derecho de uso, no el código fuente. Y nunca una versión modificada para un solo cliente: las diferencias se resuelven con configuración.

## 11. Requerimientos nuevos por ser SaaS

El catálogo anterior no los incluía. Todos son de la primera etapa, salvo donde se indica.

| ID | El sistema debe... |
|---|---|
| PL-01 | Dar de alta una botica nueva con su RUC, plan, primer usuario y datos iniciales, sin intervención técnica |
| PL-02 | Impedir que una botica vea datos de otra, y probarlo en cada publicación |
| PL-03 | Definir planes con límites (locales, cajas, módulos) sin cambiar el programa. Lo que la ley obliga está en todos los planes |
| PL-04 | Registrar los pagos de cada botica y avisar antes del vencimiento |
| PL-05 | Ante falta de pago, avisar, dar un plazo de gracia y pasar a **solo lectura**. Nunca bloquear la consulta ni la descarga de libros, recetas y comprobantes |
| PL-06 | Permitir que la caja opere varios días sin validar su suscripción cuando no hay internet |
| PL-07 | Actualizar las cajas automáticamente, fuera del horario de atención y con opción de volver atrás |
| PL-08 | Publicar un cambio normativo para todas las boticas desde un solo lugar, con fecha de vigencia |
| PL-09 | Dar soporte entrando a una botica solo con autorización del cliente, tiempo límite y registro |
| PL-10 | Mostrarte el estado de todas las boticas: última sincronización, envíos pendientes, versión instalada |
| PL-11 | Entregar todos los datos y eliminarlos al terminar el contrato, salvo lo que la ley obliga a conservar |
| PL-12 | Permitir registrarse y probar gratis sin hablar con un vendedor (etapa 2) |

## 12. Tecnologías elegidas

Versiones consultadas el 22 de diciembre de 2026 en los registros oficiales de paquetes.

| Pieza | Tecnología | Versión | Nota |
|---|---|---|---|
| Servidor web | [Axum](https://crates.io/crates/axum) sobre [Tokio](https://crates.io/crates/tokio) | 0.8 / 1.55 | Los más usados en Rust |
| Acceso a datos | [SQLx](https://crates.io/crates/sqlx) | 0.9 | Verifica las consultas al compilar. Permite usar bien la protección por filas |
| Base de datos | PostgreSQL | 18 | Ya salió la 19.0; conviene esperar sus primeras correcciones |
| Montos | [rust_decimal](https://crates.io/crates/rust_decimal) | 1.43 | Nunca números con coma flotante para dinero |
| Tareas de fondo | [Apalis](https://crates.io/crates/apalis) sobre PostgreSQL | 1.5 | Evita instalar Redis al inicio |
| Descripción de la API | [utoipa](https://crates.io/crates/utoipa) | 6.0 | Genera el cliente de TypeScript, así web y móvil no se desalinean |
| Contraseñas | [Argon2](https://crates.io/crates/argon2) | 0.6 | |
| Caja y móvil | [Tauri](https://crates.io/crates/tauri) | 2.13 | |
| Base local | SQLite con [rusqlite](https://crates.io/crates/rusqlite) | 0.44 | |
| Ticketera | [escpos](https://crates.io/crates/escpos) | 0.20 | Librería pequeña: probarla con impresoras reales |
| Pantallas | [React](https://www.npmjs.com/package/react), [TypeScript](https://www.npmjs.com/package/typescript), [Vite](https://www.npmjs.com/package/vite) | 19 / 7 / 8 | |
| Operación | Docker Compose, Caddy, GitHub Actions | | Caddy renueva solo el certificado HTTPS |

**Fuera por ahora:** Kubernetes, microservicios, Kafka, Redis, GraphQL e inteligencia artificial. Ninguno resuelve un problema que tengas hoy.

## 13. Orden de construcción

### Fase 0: cuatro pruebas antes de construir

Cada una ataca un riesgo que podría cambiar el plan.

| Prueba | Se aprueba si... | Si falla |
|---|---|---|
| **1. Dos cajas sin internet** | Venden por separado, se reconectan y el kardex cuadra sin duplicados | Limitar a una caja sin internet por local |
| **2. Boleta por PSE** | Se emite en ambiente de pruebas una boleta creada sin internet horas antes | Cambiar de proveedor o adelantar la emisión directa |
| **3. Equipos reales** | Una PC modesta con Windows 10 vende fluido e imprime boleta y rótulo | Revisar requisitos mínimos o usar una caja web |
| **4. Celular económico** | Un Android básico escanea códigos y cuenta 100 productos sin trabarse | Pasar a Capacitor |

### Fases siguientes

| Fase | Contenido | RF |
|---|---|---|
| **1. Cimientos** | Boticas, usuarios, roles, auditoría, separación de datos, publicación y respaldos | PL-01 a PL-03, RF-001 a RF-013 |
| **2. Vender** | Catálogo, compras, lotes, mostrador, caja, sincronización, actualización automática de cajas | RF-014 a RF-058, RF-075 a RF-078, PL-07 |
| **3. Cumplir** | Comprobantes, recetas, controlados, precios a DIGEMID, cambios normativos desde un solo lugar | RF-059 a RF-074, RF-080 a RF-095, PL-08 |
| **4. Demostrar** | Temperatura, ocurrencias, alertas, paquete de inspección, app móvil, exportaciones | RF-101 a RF-112, RF-129 a RF-135 |
| **5. Piloto** | 2 o 3 boticas reales, con soporte y vigilancia. Solo un sistema emite comprobantes, para no duplicar ventas ante SUNAT | PL-09, PL-10 |
| **6. Lanzamiento** | Cobros, suspensión por falta de pago, salida de clientes | PL-04 a PL-06, PL-11 |

Dentro de esos rangos se construyen solo los requerimientos marcados como etapa 1.

## 14. Riesgos principales

| Riesgo | Qué tan serio | Cómo se reduce |
|---|---|---|
| La sincronización falla en casos raros | Alto | Prueba 1, movimientos que solo se agregan y pruebas que cortan la conexión a propósito |
| Se mezclan datos entre boticas | Alto | Doble protección de la sección 4 y prueba automática por tabla |
| DIGEMID no acepta el libro electrónico | Medio | Impresión para el libro visado desde el inicio (RF-070) |
| PC antiguas en boticas | Medio | Preguntar en entrevistas qué equipo y Windows usan |
| Depender del proveedor PSE | Medio | Pieza reemplazable y copia propia de cada comprobante |
| Un solo servidor | Medio | Las cajas siguen vendiendo; restauración ensayada cada mes |
| Rust frena el avance | Medio | Pantallas en React y pocas librerías, todas conocidas |

## 15. Lo que falta decidir

| Decisión | Mi propuesta | Quién la confirma |
|---|---|---|
| Modalidad de venta | Servidor exclusivo con mantenimiento anual | Tú |
| Proveedor PSE | Cotizar tres con las preguntas de la sección 7 | Tú, con sus respuestas |
| Ubicación del VPS | Medir la demora desde Perú y comparar precios | Fase 0 |
| Datos de salud en un servidor extranjero | Entregar el trámite preparado a cada botica | Abogado |

El detalle de los datos y de la sincronización está en el documento **"Modelo de datos y sincronización"**.
