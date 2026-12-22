# Hallazgos

| Spec | Hallazgo | Severidad | Causa raíz | Estación | Cambio en la fábrica (commit) |
| --- | --- | --- | --- | --- | --- |
| 001 | `Transaccion` de `bd` recibe el SQL como texto, así que los módulos no podrán usar las consultas comprobadas al compilar que promete `03-arquitectura.md` (3.1 y 6.2) | media | Falta en el plan | arquitecto | pendiente: decidir antes de crear el primer `mod-*` |
| 001 | `chrono` y `chrono-tz`, elegidos en 0.3, están declarados sin mantenimiento | media | Falta en el plan: se verificó versión y fecha, no los avisos de mantenimiento | arquitecto | `cargo deny` lo atrapa; ítem nuevo en la plantilla de `plan.md` |
| 001 | `object_store`, previsto para archivos y respaldos, depende de `chrono`. Se retiró del montaje porque nada lo usa todavía | baja | Falta en el plan | arquitecto | pendiente: la spec que guarde el primer archivo elige entre aceptarlo con excepción escrita u otra librería |
