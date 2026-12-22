# 001 · Montaje de la fábrica

Nivel: D · Estado: en curso (la fase 0 no pide puerta propia para el montaje; lo cubre la puerta 2) · Requerimientos: ninguno de producto; prepara RNF-03, RNF-12, RNF-13 y RNF-14

## Objetivo

Dejar un repositorio que compila, pasa pruebas y hace cumplir por máquina las convenciones de `docs/03-arquitectura.md` (sección 4), para que otra conversación empiece la spec 002 sin contexto previo (D-13).

## Alcance

1. Monorepo Rust y TypeScript según 3.4, con las versiones de 3.5 y 6.1.
2. Crates `nucleo`, `puertos`, `adaptadores`, `bd`, `contratos`, `servidor` y `xtask`, solo con los ejemplos vivos que las convenciones necesitan.
3. Cliente TypeScript generado desde el contrato, con un solo endpoint: `GET /api/salud`.
4. Una pantalla en `apps/web` y otra en `apps/puesto`, con los colores, la letra y las cuatro respuestas de `docs/05-estilo-ui.md`; más la cáscara mínima de Tauri.
5. Reglas de clippy, semgrep y ESLint, cada una con un caso que demuestra que atrapa lo prohibido.
6. Agentes de los seis roles y hook de límites por rol.
7. CI de dos niveles y Compose local (Caddy, servidor, PostgreSQL 18).
8. Plantillas de specs, tableros y `CLAUDE.md` corto.

## Fuera de alcance

- Servidores, despliegue, respaldos, latencia, autenticación real e instalador de Windows.
- Sincronización, `puesto-nucleo`, `puesto-sim`, `packages/puente-puesto`, el tipo `Operacion`, el generador `nueva-operacion` y el trabajo de mutantes: llegan con la spec 002.
- Módulos `mod-*`: los crea `cargo xtask nuevo-modulo` cuando su spec los pida.
- Supuestos 2, 7 y 9 de la sección 8.3 (Windows, pgBackRest, latencia): pasan a la spec de despliegue. Del supuesto 1 aquí solo se miden los minutos de CI.

## Nivel de riesgo

1. ¿Monto o documento legal incorrecto? No: no hay cálculos de producto.
2. ¿Expone datos? No: no hay datos reales ni servidor público.
3. ¿Difícil de notar? No: cada regla se demuestra con un caso.
4. ¿Muchas combinaciones? No.

Es nivel D, pero lleva pruebas de demostración: sin ellas no se sabe si las reglas funcionan.

## Decisiones de detalle

| Tema | Decisión | Razón |
| --- | --- | --- |
| Tablas de demostración | En `crates/bd/migraciones-demo/`, esquema `demo`; las aplican solo las pruebas | No llegan a la base real |
| Hecho o maestro | Se declara en el comentario de la tabla: `clase:hecho` o `clase:maestro`. Sin declarar, la prueba del catálogo falla | Se lee del propio catálogo |
| Roles de la base | `infra/postgres/roles.sql` crea `migrador` y `app` una vez por servidor; las migraciones solo dan permisos | Los roles son globales y las pruebas corren en paralelo |
| `Secreto`, `DatoPersonal` | En `nucleo`. Muestran `***` y no se pueden convertir a JSON; el valor sale solo con `exponer()` | Exponer un dato queda a la vista en la revisión |
| Cáscara de Tauri | Espacio de trabajo propio, con su `Cargo.lock` | El nivel 1 no compila sus 439 paquetes |
| Imagen del servidor | Empaqueta el binario ya compilado | No se compila dos veces |
| CI | Un archivo de nivel 1 para Rust y otro para TypeScript, cada uno con filtro por ruta. Sin funciones de pago ni secretos | Igual en público y privado; no gasta un trabajo en decidir qué correr |
| Límites por rol | Un solo hook para los seis roles, con lista de carpetas permitidas (3.4). `holdout/`: solo tester. La conversación principal, sin rol, no se restringe | El usuario trabaja ahí |
| Segunda barrera | Cada commit lleva la línea `Rol: <rol>`. El CI rechaza un commit de backend o frontend que toque pruebas u `holdout/`, y uno de tester o adversario que toque producción | El hook no ve con certeza las rutas dentro de un comando de Bash: evita errores, no es seguridad |
| Dueños durante esta spec | T1 a T7 usan agentes generales con el rol escrito en la tarea; desde T8, los agentes de `.claude/agents/` | Los agentes todavía no existen |

## Criterios de aceptación

Desde la raíz, tras `bash infra/herramientas.sh` y con `DATABASE_URL` hacia PostgreSQL 18. «Pasa» es código de salida 0.

- **CA-1 Compilar.** Pasan `cargo build --workspace --locked`, `pnpm install --frozen-lockfile`, `pnpm -r build` y `cargo check --locked --manifest-path apps/puesto/src-tauri/Cargo.toml`.
- **CA-2 Probar.** `cargo nextest run --workspace` pasa con `TZ=America/Lima` y con `TZ=Asia/Tokyo`; `pnpm -r test` pasa; cobertura de líneas de `nucleo` ≥ 90 %.
- **CA-3 Lint.** Pasan `cargo fmt --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`, `cargo deny check`, `pnpm lint`, `pnpm tipos`, `semgrep scan --config reglas/semgrep --error --metrics=off` y `gitleaks git`.
- **CA-4 Reglas demostradas.** `bash reglas/probar.sh` lista cada regla con su caso prohibido (rechazado) y su caso permitido (aceptado), y pasa. Si se borra una regla, falla.
- **CA-5 Contratos.** Tras `cargo xtask generar-contratos`, `git diff --exit-code` pasa. Una pantalla que llama a un endpoint inexistente no compila.
- **CA-6 Servidor.** Arranca solo con `DATABASE_URL`. `curl -i localhost:8080/api/salud` da 200 y `"base":"ok"`; con la base apagada, 503 y `"base":"sin_conexion"`.
- **CA-7 Pantallas.** Playwright abre web y puesto: el botón principal es `rgb(23, 120, 78)`, la letra es Figtree y no hay peticiones a otros dominios. La web muestra el estado que devuelve el servidor.
- **CA-8 Compose.** Tras `bash infra/local.sh subir`, `http://localhost:8088/` muestra la web y `/api/salud` da 200, con PostgreSQL 18 y el rol `app`.
- **CA-9 Base.** Sin empresa fijada se ven 0 filas; insertar una fila de otra empresa falla; `UPDATE`, `DELETE` y `TRUNCATE` sobre el hecho dan «permiso denegado». La prueba del catálogo delata, una por una: tabla sin seguridad por filas, tabla sin clase, hecho con `UPDATE` y columna `double precision`.
- **CA-10 Generador.** En una copia temporal, `cargo xtask nuevo-modulo ejemplo` crea un módulo que compila y pasa CA-3. `cargo xtask verificar-limites` pasa en el repositorio y falla si el SQL de un módulo nombra el esquema de otro.
- **CA-11 Límites por rol.** `node --test .claude/hooks/` pasa. Además, con subagentes reales, se deniega con su motivo y sin cambiar el archivo: backend al editar `crates/nucleo/tests/`, backend al leer `docs/specs/_plantilla/holdout/ejemplo.md` y tester al editar `crates/nucleo/src/`. En cambio, tester sí edita la prueba y lee el holdout.
- **CA-12 CI.** Nivel 1 en verde en 8 minutos o menos; nivel 2 en verde en el pull request, en 30 o menos. Un push solo de documentación no lanza nada, y un segundo push cancela la corrida anterior. Se anotan los minutos por corrida.
- **CA-13 Retomar sin contexto.** Un agente nuevo, que solo recibe el prompt del Anexo C y lee `CLAUDE.md` y `ESTADO.md`, responde bien: qué está hecho, qué sigue, cómo se prepara el entorno, cómo se prueba un paquete y qué no puede hacer cada rol.

## Casos de oro que aplican

Ninguno.

## Preguntas abiertas

- ¿El repositorio pasa a privado? No bloquea: el CI sirve en ambos casos. En privado, los minutos gratuitos tienen tope mensual y las máquinas pueden ser más lentas (por reconfirmar).

## Decisiones del usuario

- 2026-12-22: aprobó la puerta 2 (arquitectura) y los ajustes de la metodología.
- 2026-12-22: las specs de producto, desde la 002, se desarrollan en otra conversación (D-13).
