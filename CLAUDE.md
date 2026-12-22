# Boticas · guía para agentes

## Qué es
Software para boticas peruanas, vendido como SaaS a varias empresas (cada una identificada por su RUC). El puesto de caja cobra, emite comprobantes a través de un PSE hacia SUNAT y sigue funcionando sin internet; luego sincroniza con el servidor. Hay un panel web y una versión para celular. Stack: Rust (Axum, SQLx, PostgreSQL 18), Tauri 2 para el puesto, React, Vite y TypeScript para web y puesto, Caddy y Docker Compose. Se despliega en un VPS.
Detalle: `docs/01-definiciones-base.md` (problema, actores, glosario), `docs/02-requerimientos.md` y `docs/03-arquitectura.md`.

## Estado y forma de trabajo
- Lee `docs/specs/ESTADO.md` primero: dice qué está hecho, qué sigue y qué spec está en curso.
- Método: `.claude/skills/metodologia-fabrica/SKILL.md`. Los ajustes del proyecto están en `docs/04-metodologia.md` y prevalecen sobre la skill.
- Una conversación nueva por spec. Para retomar, usa el prompt del Anexo C de la skill.
- La conversación principal es el orquestador: no programa ni redacta specs. Lanza roles, pide aprobaciones y lleva el tablero.
- Puerta humana: el usuario aprueba cada spec antes de que se escriba código.
- Las specs de producto, desde la 002, se desarrollan en otra conversación.

## Glosario
Usa los términos de `docs/01-definiciones-base.md`, sección 3, y no sus sinónimos (la columna «No usar» lista los prohibidos). Por ejemplo: Empresa, Local, Puesto de caja, Operación, Presentación, Unidad mínima, Controlado, PSE.

## Reglas de negocio pendientes
- No programes IGV, redondeo ni boleta diaria hasta que el contador responda P-04 a P-07 (`docs/01-definiciones-base.md`, sección 10).
- Las reglas sanitarias que no haya validado un químico farmacéutico llevan la marca `pendiente QF`. No frenan el desarrollo, pero sí el piloto.

## Preparar el entorno
1. `bash infra/herramientas.sh` instala las herramientas del repositorio.
2. Docker no arranca solo en este entorno. Si `docker info` falla, inicia `dockerd` en segundo plano.
3. Base para las pruebas: `bash infra/local.sh base` y `export DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/boticas`. Todo el sistema junto: `bash infra/local.sh subir` (http://localhost:8088).
4. `pnpm install --frozen-lockfile && pnpm -r build` antes de tipos, lint o pruebas de TypeScript.

## Comandos
- Compilar todo: `cargo build --workspace --locked` y `pnpm -r build`.
- Probar un solo paquete: `cargo nextest run -p <crate>` o `pnpm --filter <paquete> test`. Compila solo lo propio y usa un `CARGO_TARGET_DIR` propio fuera del repositorio.
- Suite completa, al cerrar una spec: `cargo nextest run --workspace` con `TZ=America/Lima` y con `TZ=Asia/Tokyo`, y `pnpm -r test`.
- Lint y reglas: existen clippy, semgrep, ESLint, gitleaks, cargo deny y el hook de límites por rol. Corren con `cargo clippy --workspace --all-targets --locked -- -D warnings`, `semgrep scan --config reglas/semgrep --error --metrics=off` y `pnpm lint`. Sus reglas no se repiten aquí.

## Qué puede hacer cada rol
El hook de `.claude/hooks/` impide escribir fuera de las carpetas de cada rol. Dueños por carpeta: `docs/03-arquitectura.md`, 3.4.
- backend: `crates/` de producción (nucleo, bd, adaptadores, servidor, puesto-nucleo, mod-*) y `apps/puesto/src-tauri/`. No edita pruebas ni `holdout/`.
- frontend: `apps/web/src/`, `apps/puesto/src/`, `packages/ui/` y `packages/formato/`. No llama a la red ni al puente fuera del cliente generado.
- tester: las pruebas (`tests/`, `pruebas/`, `*.test.tsx`) y `holdout/`, que solo él lee. No edita código de producción.
- adversario: sus archivos `adversario_*.rs` y `pruebas/sincronizacion/`, `pruebas/aislamiento/`. No edita producción.
- devops: `infra/`, `.github/`, `xtask/` y la configuración de Cargo y clippy.
- arquitecto: `contratos`, `puertos`, `reglas/`, `.claude/` y `docs/`.
- Generados (`packages/api-cliente/`, `packages/puente-puesto/`): nadie los edita. Se regeneran con `cargo xtask generar-contratos` y el CI compara.
- Quien implementa no edita las pruebas. Los agentes no hacen commit. El orquestador hace uno por tarea, con las líneas `Rol: <rol>` y `Tarea: T<n>`.

## Documentos
- `docs/02-requerimientos.md`: RF, RNF y HU.
- `docs/03-arquitectura.md`: arquitectura (3), convenciones críticas (4), despliegue (5), pruebas y CI (6).
- `docs/04-metodologia.md`: ajustes al método. `docs/05-estilo-ui.md`: colores, letra y pantallas.
- `docs/consultas-validadores.md`: preguntas al contador. `docs/adr/`: decisiones de arquitectura. `docs/diseno/`: diseño.
- `docs/specs/ESTADO.md`, `BACKLOG.md`, `ATAQUES.md`, `HALLAZGOS.md`, `METRICAS.md`: tableros.
- `docs/specs/NNN-nombre/`: spec.md, plan.md, tasks.md, resultados.md, cierre.md y holdout/ (solo nivel A).
- `docs/specs/_plantilla/`: plantillas para una spec nueva.
- `docs/specs/001-montaje/`: montaje de la fábrica; su `cierre.md` lista los pendientes.
