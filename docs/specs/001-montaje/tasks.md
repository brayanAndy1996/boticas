# 001 · Tareas

Modelos: Haiku = Haiku 5.5, Sonnet = Sonnet 5.6. Ninguna usa Opus: no hay reglas de negocio ni decisiones de diseño abiertas.

| ID | Rol | Modelo · esfuerzo | Depende de | TDD | ADV | ∥ | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | devops | Haiku · medium | — | — | — | ∥ T6, T7 | pendiente |
| T2 | backend | Sonnet · medium | T1 | — | — | ∥ T3–T7 | pendiente |
| T3 | backend | Sonnet · medium | T1 | — | — | ∥ T2, T4–T7 | pendiente |
| T4 | backend | Sonnet · medium | T1 | — | — | ∥ T2, T3, T5–T7 | pendiente |
| T5 | devops | Sonnet · medium | T1 | — | — | ∥ T2–T4, T6, T7 | pendiente |
| T6 | devops | Sonnet · medium | — | — | — | ∥ T1–T5, T7 | pendiente |
| T7 | devops | Haiku · medium | — | — | — | ∥ T1–T6 | pendiente |
| T8 | backend | Sonnet · medium | T2, T3, T4, T5, T6 | — | — | ∥ T9 | pendiente |
| T9 | frontend | Sonnet · medium | T4, T5, T6 | — | — | ∥ T8 | pendiente |
| T10 | tester | Sonnet · medium | T8, T9 | — | — | ∥ T11 | pendiente |
| T11 | devops | Sonnet · medium | T5, T6, T8, T9 | — | — | ∥ T10 | pendiente |
| T12 | tester | Sonnet · medium | T7, T10, T11 | — | — | — | pendiente |
| T13 | devops | Haiku · medium | T12 | — | — | — | pendiente |

**Reglas para todas**

- «Posee» es la lista completa de lo que la tarea puede escribir. Si hace falta tocar otra cosa, se avisa y se para.
- Solo T1 escribe `Cargo.lock` y `pnpm-lock.yaml`. Si falta una dependencia, se pide al orquestador, que la agrega con las demás tareas en pausa.
- Mientras otras tareas corren, se compila solo lo propio (`-p`, `--filter`), con `CARGO_TARGET_DIR` propio fuera del repositorio.
- Los agentes no hacen commit. El orquestador hace uno por tarea, con las líneas `Rol: <rol>` y `Tarea: T<n>`.
- Docker no arranca solo en este entorno: se inicia con `dockerd`. Las imágenes `postgres:18.7` y `caddy:2.11` ya se probaron aquí.

### T1 · Esqueleto del monorepo
Contexto: `docs/03-arquitectura.md` 3.4, 3.5 y 6.1; `docs/specs/001-montaje/spec.md` (Alcance y Decisiones de detalle)
Posee: archivos de la raíz salvo `CLAUDE.md`, `clippy.toml`, `deny.toml`, `eslint.config.mjs`, `.gitleaks.toml` y `.semgrepignore`; `.cargo/`; los manifiestos y puntos de entrada vacíos de `crates/`, `xtask/`, `apps/` y `packages/`; `infra/herramientas.sh`
Hacer: crear los siete crates y los paquetes `web`, `puesto`, `ui`, `formato` y `api-cliente` con **todas** las dependencias que usarán T2 a T11, en versión exacta y con sus archivos de bloqueo. Alias `cargo xtask`; pnpm 10.28.0; Playwright 1.65.2; Figtree desde `@fontsource-variable/figtree`; `apps/puesto/src-tauri` excluido del espacio de trabajo; `.ignore` con `docs/specs/*/holdout/`. `herramientas.sh` instala, sin repetir trabajo, nextest, deny, llvm-cov, semgrep y gitleaks en las versiones de 3.5 y 6.1
Hecho cuando: `bash infra/herramientas.sh && cargo build --workspace --locked && pnpm install --frozen-lockfile && pnpm -r build` termina en 0, y una segunda corrida de `herramientas.sh` no descarga nada
Escalamientos: —

### T2 · Tipos del núcleo y reloj
Contexto: `docs/03-arquitectura.md` 4 (filas 1, 2, 3, 8 y 11); `docs/adr/0006-dinero-cantidades-y-tiempo.md`; `crates/{nucleo,puertos,adaptadores}/Cargo.toml`
Posee: `crates/nucleo/src/`, `crates/puertos/src/`, `crates/adaptadores/src/`
Hacer: en `nucleo`, `Centimos` y `Unidades` (i64, suma y resta que detectan desborde, sin conversión entre sí), `FechaLima` (desde un instante UTC, sin depender de la zona del equipo), `Secreto` y `DatoPersonal`. En `puertos`, la interfaz `Reloj`; en `adaptadores::reloj`, `RelojSistema` y `RelojFijo`. Sin IGV ni redondeos. Un ejemplo `compile_fail` en la documentación muestra que `Centimos + Unidades` no compila
Hecho cuando: `cargo clippy -p nucleo -p puertos -p adaptadores -- -D warnings` y `cargo test --doc -p nucleo` terminan en 0, y `rg 'cfg\(test\)' crates/*/src` no devuelve nada
Escalamientos: —

### T3 · Base con aislamiento y hechos
Contexto: `docs/adr/0002-aislamiento-por-empresa-en-la-base.md`; `docs/adr/0007-hechos-que-solo-se-agregan.md`; `docs/03-arquitectura.md` 4 (filas 1, 4 y 5); `crates/bd/Cargo.toml`
Posee: `crates/bd/src/`, `crates/bd/migraciones/`, `crates/bd/migraciones-demo/`, `infra/postgres/`
Hacer: `roles.sql` repetible; `Bd::conectar`, `Bd::verificar`, `migrar` y `con_empresa()`, que fija la empresa solo dentro de la transacción y entrega un tipo propio, no el de SQLx; tablas `demo.maestro` y `demo.hecho`; `catalogo::revisar()`, que devuelve los fallos de CA-9. Ojo: tras una transacción, el valor de la empresa queda como texto vacío, no nulo; la política debe tratarlo como «sin empresa»
Hecho cuando: contra PostgreSQL 18, `roles.sql` corre dos veces sin error, las dos carpetas de migraciones se aplican, `revisar()` no devuelve fallos y `cargo clippy -p bd -- -D warnings` termina en 0
Escalamientos: —

### T4 · Contrato, cliente generado y xtask
Contexto: `docs/adr/0009-contratos-generados-desde-rust.md`; `docs/03-arquitectura.md` 3.2 y 4 (filas 9 y 10); `crates/contratos/Cargo.toml`; `xtask/Cargo.toml`; `packages/api-cliente/package.json`
Posee: `crates/contratos/src/`, `xtask/src/`, `xtask/plantillas/`, `xtask/casos/`, `packages/api-cliente/`
Hacer: primero el contrato de `GET /api/salud` (`estado`, `version`, `hora` en UTC, `base`; respuestas 200 y 503) y `generar-contratos`, que escribe `packages/api-cliente/openapi.json` y, con orval, el cliente y sus simuladores. `generar-contratos --solo-openapi` no necesita Node. Después, `nuevo-modulo`, `nueva-migracion` y `verificar-limites`, con `--raiz` para probarlos fuera del repositorio
Hecho cuando: generar dos veces no deja diferencias; `pnpm --filter api-cliente build` termina en 0; en una copia temporal, `nuevo-modulo ejemplo` compila; `verificar-limites` da 0 en el repositorio y 1 con `--raiz xtask/casos/limites-malo`
Escalamientos: —

### T5 · Reglas de clippy, semgrep, ESLint y dependencias
Contexto: `docs/03-arquitectura.md` 4 (tabla y «Dos avisos») y 8.2 (filas 8, 9 y 13); `package.json`; `Cargo.toml`
Posee: `clippy.toml`, `crates/bd/clippy.toml`, `crates/adaptadores/clippy.toml`, `deny.toml`, `eslint.config.mjs`, `.gitleaks.toml`, `.semgrepignore`, `reglas/`
Hacer: clippy: `f32`, `f64` y su aritmética, reloj, `Pool`, `PgPool`, `PgConnection`, `println!` y `dbg!`; `bd` y `adaptadores` repiten todo salvo su excepción. semgrep: `cfg(test)` en `src/`, `now()` en SQL de módulos, desactivar seguridad por filas, `parseFloat` y `toFixed` fuera de `packages/formato`, `new Date()` en pantallas. ESLint: `fetch`, `XMLHttpRequest` y `@tauri-apps/api` fuera del cliente generado, y límites entre carpetas. `reglas/probar.sh` corre un caso malo y uno bueno por regla; el secreto falso de gitleaks se arma al ejecutar y no se guarda
Hecho cuando: `bash reglas/probar.sh` lista todas las reglas y termina en 0; al quitar una regla en una copia temporal, termina en 1; `cargo deny check` termina en 0
Escalamientos: —

### T6 · Agentes y hook de límites
Contexto: `spec.md` (Decisiones de detalle y CA-11); `docs/03-arquitectura.md` 3.4; `.claude/skills/metodologia-fabrica/SKILL.md` (Roles y modelos, Anexo B); páginas `hooks` y `sub-agents` de code.claude.com/docs
Posee: `.claude/agents/`, `.claude/hooks/`, `.claude/settings.json`
Hacer: primero, registrar una entrada real de cada herramienta lanzada por un subagente y guardarla, sin datos privados, en `.claude/hooks/casos/`: confirma si `agent_type` es el `name` del agente y cómo se llaman los campos de `tool_input`. Luego, un solo `limites.mjs` sin dependencias para `Edit|Write|NotebookEdit|Bash|Read|Grep|Glob`, que deniega con `hookSpecificOutput.permissionDecision: "deny"` y el motivo. Toma el rol de `agent_type`; si no sirve, de `--rol <rol>` puesto en el `hooks` de cada agente. Normaliza rutas (`..`, enlaces, absolutas). Con rol, un error interno deniega; sin rol, permite. `--commits A..B` aplica la segunda barrera. Seis agentes con `name`, `description`, `model` y `effort`, y una prueba que valida los nombres de campo (uno mal escrito se ignora sin aviso)
Hecho cuando: `node --test .claude/hooks/` termina en 0 y cubre permitido y denegado para los seis roles, Bash que nombra un holdout o escribe en una prueba, y un rango de commits bueno y otro malo
Escalamientos: —

### T7 · Plantillas, tableros y CLAUDE.md
Contexto: `.claude/skills/metodologia-fabrica/SKILL.md` (Anexos A y C, Eficiencia de tokens); `docs/04-metodologia.md`; `docs/03-arquitectura.md` 3.4 y 4; `spec.md` (CA-13 y comandos de CA-1 a CA-3)
Posee: `CLAUDE.md`, `docs/specs/_plantilla/`, `docs/specs/HALLAZGOS.md`, `docs/specs/METRICAS.md`
Hacer: plantillas de `spec.md`, `plan.md`, `tasks.md`, `resultados.md` y `cierre.md`, y `holdout/ejemplo.md`, que dice que es un ejemplo. `CLAUDE.md` en 60 líneas o menos: qué es el producto, leer `ESTADO.md` primero, preparar el entorno (incluido `dockerd`), comandos por paquete, línea `Rol:` en los commits, marca `pendiente QF`, puertas humanas y punteros a `docs/`. No repite lo que ya comprueba una máquina
Hecho cuando: `wc -l CLAUDE.md` da 60 o menos, todas las rutas que cita existen o las crea esta spec, y `docs/specs/_plantilla/` tiene los seis archivos
Escalamientos: —

### T8 · Servidor y cáscara de Tauri
Contexto: `crates/{contratos,bd,puertos,adaptadores}/src/lib.rs`; `crates/servidor/Cargo.toml`; `docs/03-arquitectura.md` 3.1 y 4 (filas 8 y 12); `apps/puesto/src-tauri/Cargo.toml`
Posee: `crates/servidor/src/`, `apps/puesto/src-tauri/` y correcciones en `crates/{nucleo,puertos,adaptadores,bd}/src/` que pida clippy
Hacer: órdenes `servidor servir` (por defecto, puerto 8080) y `servidor migrar`; `/api/salud` con el reloj inyectado y 503 si la base no responde; registros con `tracing`; arranque sin credenciales externas y apagado ordenado. El enrutador se expone como biblioteca para las pruebas. Cáscara: una ventana que abre `apps/puesto`, sin órdenes propias
Hecho cuando: CA-6 se cumple con `curl`; `cargo clippy --workspace --all-targets --locked -- -D warnings` y `cargo check --locked --manifest-path apps/puesto/src-tauri/Cargo.toml` terminan en 0
Escalamientos: —

### T9 · Pantallas de web y puesto
Contexto: `docs/05-estilo-ui.md`; `docs/diseno/envases/` (solo un dibujo); `packages/api-cliente/` (lo que exporta); `eslint.config.mjs`; `apps/{web,puesto}/package.json`
Posee: `packages/ui/`, `packages/formato/`, `apps/web/` y `apps/puesto/` salvo `src-tauri/`, los `package.json` y los `*.test.ts(x)`
Hacer: `ui` con los colores y medidas como variables CSS, botón, tarjeta, etiqueta de conexión y las cuatro respuestas (icono, título y texto). `formato` con `Centimos` de marca, dinero («S/ 12.50») y fecha de Lima. Web: estado del servidor con el cliente generado, útil en celular y escritorio, y manifiesto para instalarla, sin trabajar sin conexión. Puesto: muestra de caja con menú de 96 px y panel derecho, rotulada «datos de ejemplo», sin llamadas a la red
Hecho cuando: `pnpm lint`, `pnpm tipos` y `pnpm -r build` terminan en 0, y una captura de cada pantalla (web a 390 y 1440 px, puesto a 1440 px) respeta `docs/05-estilo-ui.md`
Escalamientos: —

### T10 · Pruebas de demostración
Contexto: `spec.md` (CA-2, CA-5, CA-6, CA-7 y CA-9); interfaz pública de `crates/{nucleo,bd,servidor,adaptadores}/src/lib.rs`; `packages/{ui,formato}/src/index.ts`; `apps/{web,puesto}/src/`
Posee: `crates/*/tests/`, `pruebas/e2e/`, `*.test.ts(x)` en `apps/` y `packages/`
Hacer: `nucleo`: límites, desborde y cambio de día en Lima. `bd`: todo CA-9, con el rol `app`. `servidor`: 200 con hora exacta por `RelojFijo`, 503, arranque sin credenciales, todas las rutas del OpenAPI existen y prueba del canario (PIN, clave y nombre sembrados no aparecen en registros ni errores). TypeScript: formato, y un caso `@ts-expect-error` que llama a un endpoint inexistente. E2E de CA-7, con la dirección por variable y Chromium por `CHROMIUM_PATH=/opt/pw-browsers/chromium`, porque el instalado aquí no es el de Playwright 1.65
Hecho cuando: CA-2 y CA-7 pasan. Si una prueba descubre un error, se reporta y no se toca producción
Escalamientos: —

### T11 · Compose local y CI
Contexto: `spec.md` (Decisiones de detalle, CA-1 a CA-5, CA-8 y CA-12); `docs/03-arquitectura.md` 6.2; `infra/postgres/`; `infra/herramientas.sh`; `reglas/probar.sh`; `package.json`
Posee: `infra/compose/`, `infra/local.sh`, `.github/workflows/`
Hacer: Compose con `postgres:18.7` (volumen en `/var/lib/postgresql`), un paso `migrar` con el rol `migrador`, el servidor con el rol `app` y Caddy en 8088. Nivel 1: `nivel1-rust.yml` (con PostgreSQL 18 para el catálogo y cobertura de `nucleo`) y `nivel1-ts.yml`, en cada push salvo a `main`; gitleaks y `limites.mjs --commits` en ambos, con el historial completo. Nivel 2: pull request que no sea borrador, `main` y a mano; suite completa, Compose con E2E, y la cáscara solo si cambió. Permiso de solo lectura, acciones fijadas por su código de commit, caché por archivo de bloqueo, cancelación, tiempo máximo por trabajo, artefactos solo si falla y por 3 días; nunca `pull_request_target`
Hecho cuando: CA-8 se cumple; `actionlint` no da avisos; cada orden de los flujos termina en 0 al correrla aquí; y, cuando el orquestador empuje la rama, el nivel 1 queda en verde en 8 minutos o menos
Escalamientos: —

### T12 · Verificación
Contexto: `spec.md` (Criterios de aceptación); `docs/specs/_plantilla/resultados.md`
Posee: `docs/specs/001-montaje/resultados.md`
Hacer: en un clon limpio, correr CA-1 a CA-11 y anotar por cada uno la orden, el código de salida y las líneas que lo prueban. Para CA-11, el orquestador lanza un subagente real `backend` y otro `tester` con los intentos permitidos y prohibidos, y se guarda la respuesta del hook y `git status` limpio. Un criterio que falla vuelve a quien hizo la tarea; el tester no lo arregla
Hecho cuando: `resultados.md` tiene CA-1 a CA-11 en «cumple» con su evidencia, y CA-12 y CA-13 marcados «se comprueba en T13»
Escalamientos: —

### T13 · Cierre
Contexto: `docs/specs/_plantilla/cierre.md`; `docs/specs/001-montaje/tasks.md`; `docs/specs/{ESTADO,HALLAZGOS,METRICAS}.md`; `spec.md` (CA-12 y CA-13)
Posee: `docs/specs/001-montaje/{cierre,tasks,resultados}.md` (en `resultados.md`, solo CA-12 y CA-13), `docs/specs/{ESTADO,HALLAZGOS,METRICAS}.md`
Hacer: actualizar `ESTADO.md` (001 verificada; sigue el paso 0.5, backlog y puerta 3; después la 002, en otra conversación). El orquestador abre el pull request y lanza el agente sin contexto de CA-13; devops anota los minutos de cada nivel, las respuestas, `cierre.md` y la fila de `METRICAS.md`. Los pendientes fuera de alcance quedan en `cierre.md`
Hecho cuando: nivel 1 y nivel 2 en verde sobre el último commit, CA-12 y CA-13 en «cumple», métricas sin campos vacíos y pull request listo para fusionar
Escalamientos: —
