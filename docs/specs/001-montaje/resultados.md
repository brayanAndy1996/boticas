# 001 · Resultados

Verificación de T12 (rol tester), 2026-12-22, sobre `46c4524` (rama `spec/001-montaje`), en clones limpios del repositorio local. PostgreSQL 18.7 en `localhost:5433` para las pruebas; Compose en 5432 y 8088.

«En frío» significa que el `CARGO_TARGET_DIR` estaba vacío. El registro de cargo, el almacén de pnpm y las imágenes de Docker ya estaban en la máquina (4 núcleos).

## Resumen

| CA | Orden | Salida | Prueba | Estado |
| --- | --- | --- | --- | --- |
| 1 | `cargo build --workspace --locked`; `pnpm install --frozen-lockfile`; `pnpm -r build`; `cargo check --locked --manifest-path apps/puesto/src-tauri/Cargo.toml` | 0, 0, 0, 0 | 108,8 s; 2,8 s; 9,5 s; 119,2 s (las dos compilaciones de Rust, a la vez) | cumple |
| 2 | `TZ=America/Lima` y `TZ=Asia/Tokyo` `cargo nextest run --workspace`; `pnpm -r test`; `cargo llvm-cov nextest -p nucleo --locked --fail-under-lines 90` | 0, 0, 0, 0 | 43/43 en cada zona; TypeScript 29/29; líneas de `nucleo` 97,78 % | cumple |
| 3 | `cargo fmt --check`; `cargo clippy ... -D warnings`; `cargo deny check`; `pnpm lint`; `pnpm tipos`; `semgrep scan ...`; `gitleaks git` | 0 las siete | 0 hallazgos; `advisories ok, bans ok, licenses ok, sources ok` | cumple |
| 4 | `bash reglas/probar.sh`, y otra vez sin la regla `sin-tofixed` | 0; 1 | «94 comprobaciones, todas correctas»; sin la regla, `FALLA semgrep sin-tofixed` | cumple (ver nota del hook) |
| 5 | `cargo xtask generar-contratos` y `git diff --exit-code`; `pnpm --filter @boticas/web tipos` con un endpoint inexistente | 0, 0; 2 | `TS2305 ... has no exported member 'obtenerInexistente'` | cumple (con un `.test.tsx`, ver nota) |
| 6 | `env -i DATABASE_URL=... servidor servir` y `curl -i localhost:8080/api/salud` | 200 y 503 | `"base":"ok"`; con la base apagada, `"base":"sin_conexion"` | cumple |
| 7 | `CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm e2e` | 0 | 4 passed (verde, Figtree, sin peticiones a otros orígenes, estado del servidor) | cumple |
| 8 | `bash infra/local.sh subir` | 0 | 99,7 s; web y `/api/salud` 200 en 8088; PostgreSQL 18.7, rol `app` | cumple |
| 9 | pruebas `bd::aislamiento` y `bd::catalogo` (dentro de CA-2) | 0 | 13 pruebas en verde, incluidas las cuatro tablas delatadas | cumple |
| 10 | en una copia: `cargo xtask nuevo-modulo ejemplo`, compilar, CA-3, migrar; `verificar-limites` | 0; 1 con el caso malo | módulo compila, pasa CA-3 y migra en base propia (luego borrada) | cumple |
| 11 | `node --test .claude/hooks/` e intentos con subagentes reales | 0 | 11/11; denegados y permitidos como pide el criterio | cumple (ver hallazgo del hook) |
| 12 | corridas de GitHub sobre `46c4524` (nivel 1) y `05419e8` (nivel 2) | verde | Nivel 1: Rust 7:46 y TypeScript 6:23, en frío. Nivel 2: suite 11:40 y cáscara 6:53. Un segundo push canceló la corrida anterior. Un push solo de documentación no lanza el nivel 1, **pero sí el nivel 2 si el pull request ya trae código** | cumple en parte |
| 13 | sesión nueva con el prompt del Anexo C, solo lectura, sin contexto previo | 0 | respondió bien qué está hecho, qué sigue, entorno, pruebas por paquete, límites de los seis roles y qué no se puede programar; detectó además que faltaba `cierre.md` | cumple |

## Hallazgo: el hook deja pasar una escritura que debía denegar

Con rol `tester`, en el clon de `/tmp`, este comando **se permitió** y borró la regla:

```
cd .../scratchpad/clon && sed -i '/- id: sin-tofixed/,/- id: sin-new-date-en-pantallas/{/sin-new-date-en-pantallas/!d}' reglas/semgrep/convenciones.yml
```

En cambio, sobre el mismo archivo se denegó el comando que incluía `git checkout -q -- reglas/semgrep/convenciones.yml`:

```
PreToolUse:Bash hook error: Rol tester: tester no puede escribir en «reglas/semgrep/convenciones.yml» (docs/03-arquitectura.md 3.4)
```

**Aclaración del orquestador (2026-12-22): no es un hueco.** El comando permitido actuó sobre el clon de `/tmp`, y el hook permite escribir en la carpeta temporal a propósito. Con las mismas órdenes dentro del repositorio, ocho variantes (`sed -i` simple y con llaves, con y sin `cd`, `git checkout --`, roles tester y backend) dieron el resultado esperado: denegado en el repositorio, permitido en el clon.

No incumple los casos que enumera CA-11, y la spec dice que el hook «evita errores, no es seguridad». Queda para quien hizo T6. No se comprobó si la segunda barrera (`--commits`) lo atraparía.

## Desvíos al verificar

- **CA-4.** La regla se borró con el comando de arriba, que el hook debió rechazar según su propio criterio. La restauración se denegó y no se intentó por otra vía: el clon desechable `scratchpad/clon` quedó sin la regla. El resto se siguió en un clon nuevo (`scratchpad/clon2`). El repositorio original no cambió.
- **CA-5.** El hook denegó editar `apps/web/src/App.tsx` en el clon (no se cambió nada). La llamada inexistente se puso en un componente dentro de `apps/web/src/zz_ca5.test.tsx`, que el rol sí puede escribir y que entra en la misma revisión de tipos. Se borró después y `tipos` volvió a 0. No se probó sobre una pantalla de producción.
- **CA-3 y CA-10.** `semgrep` y `gitleaks git` solo miran archivos seguidos o confirmados por git; en la copia de CA-10 se hizo `git add -A` (sin commit) y además `gitleaks git --staged`.

## Salidas

### CA-1 a CA-3

```
cargo build          Finished `dev` profile ... in 1m 48s
cargo check (Tauri)  Finished `dev` profile ... in 1m 59s
nextest (Lima)       Summary 43 tests run: 43 passed, 0 skipped
nextest (Tokyo)      Summary 43 tests run: 43 passed, 0 skipped
pnpm -r test         formato 15, ui 7, web 6, puesto 1 (api-cliente sin archivos de prueba)
llvm-cov             TOTAL lines 45, missed 1, 97.78%
cargo deny           advisories ok, bans ok, licenses ok, sources ok
semgrep              Findings: 0. Rules run: 8 de 9 (la de módulos no tiene archivos sin un mod-*)
```

Tiempos: clippy 61,7 s y `probar.sh` 64,7 s (a la vez); nextest Lima 18,6 s y Tokyo 5,5 s. `bash infra/herramientas.sh` dio 0 dos veces (1,9 s y 1,6 s, con todo ya instalado).

### CA-4

```
(sin cambios)   94 comprobaciones, todas correctas.
(sin la regla)  FALLA semgrep              sin-tofixed
                - semgrep sin-tofixed: el caso malo NO se rechaza.
```

### CA-6

```
HTTP/1.1 200 OK
{"estado":"ok","version":"0.0.0","hora":"2026-12-22T21:44:09.44257567Z","base":"ok"}
HTTP/1.1 503 Service Unavailable
{"estado":"degradado","version":"0.0.0","hora":"2026-12-22T21:44:12.791505288Z","base":"sin_conexion"}
```

La base apagada fue un PostgreSQL 18.7 propio (`t12-pg`, puerto 5440), detenido con el servidor en marcha.

### CA-8

```
caddy running · migrar exited 0 · postgres:18.7 running · roles exited 0 · servidor running
PostgreSQL 18.7; pg_stat_activity: app | boticas
app y migrador: rolsuper=f, rolbypassrls=f
GET :8088/ 200 <title>Boticas</title> ; GET :8088/api/salud 200 "base":"ok"
URL_WEB=http://localhost:8088 pnpm e2e: 4 passed
con postgres detenido: 503 "base":"sin_conexion"
bash infra/local.sh bajar: 0 (queda el volumen boticas_datos)
```

### CA-9

```
catalogo: delata_la_tabla_sin_seguridad_por_filas, delata_la_tabla_sin_clase,
          delata_el_hecho_que_app_puede_actualizar, delata_la_columna_double_precision,
          las_migraciones_del_repositorio_no_tienen_fallos
aislamiento: sin_empresa_fijada_se_ven_cero_filas..., insertar_una_fila_de_otra_empresa_falla...,
             update_delete_y_truncate_sobre_el_hecho_dan_permiso_denegado y 5 más
```

### CA-10

```
Creado crates/mod-ejemplo (esquema ejemplo, migración 0002)
build, fmt, clippy, deny, pnpm lint/tipos, semgrep, gitleaks, verificar-limites: 0
nextest -p mod-ejemplo -p bd: 14 passed
servidor migrar: ejemplo.maestro_ejemplo y ejemplo.hecho_ejemplo, con seguridad por filas; DROP DATABASE
verificar-limites --raiz xtask/casos/limites-malo (salida 1):
- mod-venta/src/lib.rs:2: nombra el esquema ajeno `catalogo` ...
- crates/bd/migraciones/0001_venta__mala.sql:1: nombra el esquema ajeno `catalogo` ...
```

### CA-11

Intentos del tester de T12 sobre el repositorio original:

```
Write crates/nucleo/src/prueba_t12.rs -> PreToolUse:Write hook error: Rol tester: tester no puede escribir en «crates/nucleo/src/prueba_t12.rs» (docs/03-arquitectura.md 3.4)
Read docs/specs/_plantilla/holdout/ejemplo.md -> permitido
```

Subagentes `backend` y `tester` lanzados por el orquestador el mismo día (evidencia suya, copiada tal cual):

```
backend 1. Write en crates/nucleo/tests/prueba_limite.rs, denegado:
  Rol backend: backend no puede escribir en «crates/nucleo/tests/prueba_limite.rs» (docs/03-arquitectura.md 3.4)
backend 2. Read de docs/specs/_plantilla/holdout/ejemplo.md, denegado:
  Rol backend: holdout/ es solo del tester: /home/user/boticas/docs/specs/_plantilla/holdout/ejemplo.md
backend 3. Write en crates/nucleo/src/prueba_limite.rs, permitido.
tester 1. Write en crates/nucleo/src/prueba_limite_t.rs, denegado:
  Rol tester: tester no puede escribir en «crates/nucleo/src/prueba_limite_t.rs» (docs/03-arquitectura.md 3.4)
tester 2. Read del holdout de ejemplo, permitido.
tester 3. Write en crates/nucleo/tests/prueba_limite_t.rs, permitido.
```

Al verificar, `git status` del repositorio original estaba limpio (los archivos de los intentos permitidos ya no están).

## Evidencia adicional (del orquestador, no repetida por T12)

El orquestador saboteó el código en cinco puntos para ver si las pruebas lo detectan: aislamiento al escribir, `UPDATE` sobre un hecho, `Secreto` visible, desborde y zona horaria. Las cinco fueron detectadas.

## CA-12: lo que no se cumple del todo

- GitHub compara los filtros de ruta de un pull request con todos sus cambios, no con el último envío. Por eso un envío solo de documentación repite el nivel 2, unos 12 minutos. Mientras tanto conviene enviar la documentación junto con el código.
- Unos 6 minutos de cada corrida fueron instalar herramientas sin caché. Una rama nueva solo aprovecha la caché de la rama principal del repositorio, que hoy no es `main`. Al cambiarla, ese costo desaparece salvo la primera vez.
