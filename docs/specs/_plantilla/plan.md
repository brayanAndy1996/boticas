# NNN · Plan
## Archivos (crear / modificar)
## Contratos (tipos, endpoints, tablas)
## Decisiones y alternativas descartadas
## Riesgos
## Checklist de la fábrica
- [ ] ¿Toca datos de otro cliente? → aislamiento y su prueba
- [ ] ¿Toca dinero o cálculos legales? → tipo correcto y casos de oro
- [ ] ¿Toca secretos? → nunca en logs ni respuestas
- [ ] ¿Toca fecha u hora? → hora y vigencia (UTC, día de Lima, reloj inyectado)
- [ ] ¿Debe funcionar sin internet? → operación sin internet y su prueba
- [ ] ¿Deja registro? → bitácora (qué se guarda, quién y cuándo)
- [ ] ¿Agrega una dependencia? → `cargo deny check` sin avisos, dos semanas o más de publicada
- [ ] ¿Usa términos de negocio? → términos del glosario (docs/01-definiciones-base.md, sección 3)
