# Estado

**Fase 0 terminada: las tres puertas están aprobadas (2026-12-22). Empieza el desarrollo.** Qué sigue: la **spec 002, prueba de sincronización** (nivel A), en una conversación nueva. Primer paso del ciclo: el arquitecto escribe `docs/specs/002-prueba-sincronizacion/spec.md` y el usuario la aprueba antes de cualquier código. Compromiso actual: hasta el hito 3 (`BACKLOG.md`).

| Paso | Salida | Estado |
| --- | --- | --- |
| 0.1 Descubrimiento | `docs/01-definiciones-base.md`, `docs/02-requerimientos.md` | aprobado (puerta 1, 2026-12-22) |
| Estilo visual (agregado por el usuario) | `docs/05-estilo-ui.md` y lienzo | aprobado (2026-12-22) |
| 0.2 Riesgo del dominio | sección en `docs/03-arquitectura.md`, `docs/specs/ATAQUES.md` | aprobado (puerta 2, 2026-12-22) |
| 0.3 Arquitectura y stack | `docs/03-arquitectura.md`, `docs/adr/` | aprobado (puerta 2, 2026-12-22) |
| 0.4 Montaje de la fábrica | spec 001 | hecho |
| 0.5 Backlog | `docs/specs/BACKLOG.md` y este tablero | aprobado (puerta 3, 2026-12-22) |

| Spec | Nivel | Estado | Tarea actual | Nota (≤ 200 caracteres) |
| --- | --- | --- | --- | --- |
| 001 Montaje | D | hecha | - | PR #1. Pendientes heredados en `001-montaje/cierre.md` |
| 002 Prueba de sincronización | A | siguiente | - | Dos puestos sin internet y un servidor (CO-08 A y B). Si falla, se revisa la arquitectura. Incluye el hallazgo de consultas en `bd` |
| 003 Aislamiento entre empresas | A | en backlog | - | Prueba de todas las tablas y accesos con dos empresas |
| 004 Usuarios, sesiones y permisos | A | en backlog | - | Incluye PIN propio e ingreso sin internet en el puesto |
| 005 Bitácora y acceso de soporte | A | en backlog | - | Bitácora inalterable; soporte con autorización, plazo y registro |
| 006 Equipos: alta, baja y recuperación | A | en backlog | - | Equipo clonado, copia restaurada, cambio de reloj y serie nueva (supuesto 6) |
| 007 Archivos privados y títulos del personal | A | en backlog | - | Primer archivo guardado: resuelve el hallazgo de `object_store` y `chrono` |
| 008 Alta de empresa, ingreso y configuración | C | en backlog | - | Marco web y celular; diseña ingreso y configuración |
| 009 Servidor de pruebas e instalador | C | en backlog | - | Solo datos ficticios. Supuestos 1, 2, 8 y 9. El usuario contrata el servidor |
| 010 Reglas con vigencia | A | en backlog | - | Reglas por fecha, publicadas para todas las empresas |
| 011 Producto, presentaciones y clasificación | A | en backlog | - | Se construye con una lista de ejemplo; la vigente (P-10) y el QF (P-02), antes del piloto |
| 012 Catálogo de DIGEMID | A | en backlog | - | No empieza sin P-10: de dónde se baja el catálogo y su formato |
| 013 Pantallas de productos | C | en backlog | - | Registro y búsqueda; diseña la ficha de producto |
| 014 Partidas, saldo y salida por vencimiento | A | en backlog | - | CO-04 y CO-05: descuenta la partida que vence primero |
| 015 Vencimiento e inmovilización | A | en backlog | - | Regla de P-09 configurable, con la lectura estricta mientras no haya QF |
| 016 Costo real por unidad mínima | A | en backlog | - | Bonificaciones y divisiones inexactas. Candidata a B, si el usuario lo aprueba |
| 017 Recepción de compras y proveedores | C | en backlog | - | Supuesto 4: lector de códigos en celulares reales. Sin internet se recibe en el puesto (D-08) |
| 018 Importación desde Excel | A | en backlog | - | Archivo ajeno y grande: filas incompletas listadas, nada peligroso ejecutado |
| 019 Pantallas de inventario y carga inicial | C | en backlog | - | Usa las reglas de 015 y 018; diseña la importación |
| 020 Importes, IGV, redondeo y pagos | A | en backlog | - | No empieza sin P-03, P-04 y P-05. CO-01, CO-02 y CO-03 |
| 021 Turno de caja | A | en backlog | - | Contado contra esperado por medio de pago |
| 022 Comprobantes: series, contenido y umbrales | A | en backlog | - | No empieza sin P-03, P-07 y PSE elegido (P-08, D-11). CO-06 |
| 023 Envío al PSE y conservación | A | en backlog | - | Cada comprobante llega una sola vez; pendientes, rechazados y plazos |
| 024 Boleta diaria | A | en backlog | - | No empieza sin P-06 y P-07. CO-07 |
| 025 Venta completa, con y sin internet | A | en backlog | - | Une existencias, caja y comprobante en una operación. CO-08 de punta a punta |
| 026 Pantallas de venta y cierre de caja | C | en backlog | - | Incluye la antigua 027. Hay que diseñar el cierre de caja y los retiros |
| 028 Impresión de boleta y rótulo | C | en backlog | - | Supuesto 3: PC y ticketera reales, instaladas con el instalador de Windows |
| 029 Turno del QF | A | se revisa tras el hito 3 | - | El QF nunca hereda la sesión de otro. `pendiente QF` |
| 030 Registro y custodia de recetas | A | se revisa tras el hito 3 | - | Dato de salud. Decide si se cifra la base local. `pendiente QF` |
| 031 Aprobación del QF y entrega | A | se revisa tras el hito 3 | - | CO-10 completo. `pendiente QF` |
| 032 Pantallas de receta | C | se revisa tras el hito 3 | - | Aprobar ya está diseñada; diseña registro de receta y turno del QF |
| 033 Notas de crédito, bajas de comprobante y devoluciones | A | se revisa tras el hito 3 | - | No empieza sin un ejemplo real del contador: aún no hay caso de oro |
| 034 Conteo y ajustes | A | se revisa tras el hito 3 | - | CO-09: contar mientras otros puestos venden sin internet |
| 035 Pantallas de notas de crédito y devoluciones | C | se revisa tras el hito 3 | - | Diseña notas de crédito y devoluciones |
| 036 Pantallas de conteo y acta de baja | C | se revisa tras el hito 3 | - | Contar ya está diseñada; diseña conteo en el puesto y acta de baja |
| 037 Precios, márgenes y lista comparativa | C | se revisa tras el hito 3 | - | Sin bloqueo externo. La venta bajo el costo pide autorización |
| 038 Libro de ocurrencias, expedientes, SRA y plazos | A | se revisa tras el hito 3 | - | Incluye la antigua 039. Plazos de 48 horas, 7 y 30 días. `pendiente QF` |
| 040 Temperatura e incidencias | C | se revisa tras el hito 3 | - | Pantalla de temperatura ya diseñada. `pendiente QF` |
| 041 Rastreo de lotes y alertas | B | se revisa tras el hito 3 | - | Ataque en un punto: comparar códigos de lote |
| 042 Archivo de precios para DIGEMID | A | se revisa tras el hito 3 | - | No empieza sin la plantilla vigente (P-10). Candidata a B, si el usuario lo aprueba |
| 043 Avisos y recordatorios | B | se revisa tras el hito 3 | - | Vencimientos, mínimos, destrucción y envío mensual |
| 044 Pantallas de cumplimiento | C | se revisa tras el hito 3 | - | Diseña reporte a DIGEMID, libro, expedientes y SRA |
| 045 Panel del dueño y paquete de inspección | B | se revisa tras el hito 3 | - | Reúne datos ya calculados; el riesgo es que falte uno |
| 046 Consulta pública de comprobantes | A | se revisa tras el hito 3 | - | Única puerta sin usuario. Podría cubrirla el PSE |
| 047 Exportación, entrega y eliminación de datos | A | se revisa tras el hito 3 | - | Eliminar no tiene vuelta; no cierra sin P-14 |
| 048 Actualización y vigilancia de equipos | B | se revisa tras el hito 3 | - | Ataque en un punto: actualizar con envíos pendientes |
| 049 Producción y respaldo | A | se revisa tras el hito 3 | - | Restauración ensayada en 4 horas. Supuestos 1 y 7. Evidencia: ensayos, no mutantes |
| 050 Piloto en la botica | C | se revisa tras el hito 3 | - | No empieza sin QF, abogado y P-01. Supuesto 10 |
