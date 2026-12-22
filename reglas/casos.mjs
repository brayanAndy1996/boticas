// Casos de cada regla: `mal` debe rechazarse y `bien` aceptarse. Los ejecuta probar.mjs.

// --- clippy. `salvo`: configuraciones (bd, adaptadores) donde `mal` es la excepción y debe aceptarse. ---
const tipo = (t) => `pub fn caso(_x: Option<${t}>) {}\n`;
const llamada = (e) => `pub fn caso() { let _ = ${e}; }\n`;
const bien = {
  dinero: "pub fn caso(centimos: i64) -> Option<i64> { centimos.checked_add(1) }\n",
  conexion: "pub fn caso(_url: &str) {}\n",
  reloj: "pub fn caso(ahora: jiff::Timestamp) -> i64 { ahora.as_second() }\n",
  salida: 'use std::io::Write;\npub fn caso() -> std::io::Result<()> { writeln!(std::io::stdout(), "ok") }\n',
};
const disTipo = (path, uso = path, salvo = []) => ({
  regla: path, codigo: "clippy::disallowed_types", ruta: path, mal: tipo(uso),
  bien: salvo.length ? bien.conexion : bien.dinero, salvo,
});
const disReloj = (path, expr) => ({
  regla: path, codigo: "clippy::disallowed_methods", ruta: path, mal: llamada(expr), bien: bien.reloj, salvo: ["adaptadores"],
});
const disMacro = (m, mal) => ({
  regla: `std::${m}`, codigo: "clippy::disallowed_macros", ruta: `std::${m}`, mal, bien: bien.salida, salvo: [],
});
const lint = (nombre, mal, ok) => ({ regla: `lint ${nombre}`, codigo: `clippy::${nombre}`, mal, bien: ok, salvo: [] });

export const clippy = [
  disTipo("f32"),
  disTipo("f64"),
  disTipo("sqlx::Pool", "sqlx::Pool<sqlx::Postgres>", ["bd"]),
  disTipo("sqlx::PgPool", "sqlx::PgPool", ["bd"]),
  disTipo("sqlx::PgConnection", "sqlx::PgConnection", ["bd"]),
  disTipo("sqlx::pool::PoolOptions", "sqlx::pool::PoolOptions<sqlx::Postgres>", ["bd"]),
  disTipo("sqlx::postgres::PgPoolOptions", "sqlx::postgres::PgPoolOptions", ["bd"]),
  disTipo("sqlx::pool::PoolConnection", "sqlx::pool::PoolConnection<sqlx::Postgres>", ["bd"]),
  disReloj("jiff::Timestamp::now", "jiff::Timestamp::now()"),
  disReloj("jiff::ZonedDateTime::now", "jiff::ZonedDateTime::now()"),
  disReloj("std::time::SystemTime::now", "std::time::SystemTime::now()"),
  disReloj("std::time::SystemTime::elapsed", "std::time::UNIX_EPOCH.elapsed()"),
  disReloj("std::time::Instant::now", "std::time::Instant::now()"),
  { ...disReloj("std::time::Instant::elapsed", ""), mal: "pub fn caso(i: std::time::Instant) { let _ = i.elapsed(); }\n" },
  disMacro("println", 'pub fn caso() { println!("x"); }\n'),
  disMacro("print", 'pub fn caso() { print!("x"); }\n'),
  disMacro("eprintln", 'pub fn caso() { eprintln!("x"); }\n'),
  disMacro("eprint", 'pub fn caso() { eprint!("x"); }\n'),
  disMacro("dbg", "pub fn caso() -> i64 { dbg!(1) }\n"),
  lint("float_arithmetic", "pub fn caso() { let _ = 0.1 + 0.2; }\n", bien.dinero),
  lint("print_stdout", 'pub fn caso() { println!("x"); }\n', bien.salida),
  lint("print_stderr", 'pub fn caso() { eprintln!("x"); }\n', bien.salida),
  lint("dbg_macro", "pub fn caso() -> i64 { dbg!(1) }\n", bien.dinero),
];

// --- semgrep: por id de regla, archivos [ruta, contenido]. ---
export const semgrep = {
  "cfg-test-en-src": {
    mal: [
      ["crates/x/src/a.rs", "#[cfg(test)]\nmod pruebas {}\n"],
      ["crates/x/src/b.rs", "#![cfg(any(test, feature = \"x\"))]\n"],
    ],
    bien: [["crates/x/tests/a.rs", "#[cfg(test)]\nmod pruebas {}\n"], ["crates/x/src/c.rs", "pub fn f() {}\n"]],
  },
  "now-en-sql-de-modulo": {
    mal: [
      ["crates/mod-x/src/a.rs", 'const Q: &str = "SELECT now()";\n'],
      ["crates/mod-x/migraciones/b.sql", "CREATE TABLE t (en timestamptz DEFAULT CURRENT_TIMESTAMP);\n"],
    ],
    bien: [["crates/mod-x/src/c.rs", 'const Q: &str = "SELECT $1::timestamptz";\n']],
  },
  "sin-desactivar-seguridad-por-filas": {
    mal: [
      ["crates/x/migraciones/a.sql", "ALTER TABLE t DISABLE ROW LEVEL SECURITY;\n"],
      ["crates/x/migraciones/b.sql", "ALTER TABLE t NO FORCE ROW\n  LEVEL SECURITY;\n"],
      ["infra/c.sql", "ALTER ROLE app BYPASSRLS;\n"],
      ["crates/x/src/d.rs", 'const Q: &str = "SET row_security = off";\n'],
    ],
    bien: [["infra/e.sql", "CREATE ROLE app NOBYPASSRLS;\nALTER TABLE t ENABLE ROW LEVEL SECURITY;\n"]],
  },
  "empresa-solo-con-empresa": {
    mal: [
      ["crates/mod-x/src/e.rs", "const Q: &str = \"SELECT set_config('x', $1, true)\";\n"],
      ["crates/mod-x/migraciones/f.sql", "SET LOCAL app.empresa_id = '1';\n"],
      ["crates/servidor/src/g.rs", 'const K: &str = "app.empresa_id";\n'],
    ],
    bien: [
      ["crates/bd/src/h.rs", "const Q: &str = \"SELECT set_config('app.empresa_id', $1, true)\";\n"],
      ["crates/mod-x/src/i.rs", 'const Q: &str = "SELECT empresa_id FROM mod_x.t";\n'],
    ],
  },
  "reloj-fuera-de-reloj": {
    mal: [["crates/adaptadores/src/pse.rs", "pub fn f() { let _ = jiff::Timestamp::now(); }\n"]],
    bien: [["crates/adaptadores/src/reloj.rs", "pub fn f() { let _ = jiff::Timestamp::now(); }\n"]],
  },
  "sin-chrono": {
    mal: [
      ["crates/x/src/j.rs", "use chrono::Utc;\n"],
      ["crates/x/src/k.rs", "pub fn f(_: chrono_tz::Tz) {}\n"],
    ],
    bien: [["crates/x/src/l.rs", "use jiff::Timestamp;\n"]],
  },
  "sin-parsefloat": {
    mal: [["apps/web/src/a.ts", 'parseFloat("1");\n'], ["packages/ui/src/b.ts", 'Number.parseFloat("1");\n']],
    bien: [["packages/formato/src/c.ts", 'parseFloat("1");\n'], ["apps/web/src/d.ts", 'Number.parseInt("1", 10);\n']],
  },
  "sin-tofixed": {
    mal: [["apps/web/src/e.tsx", "export const f = (n: number) => <b>{n.toFixed(2)}</b>;\n"]],
    bien: [["packages/formato/src/f.ts", "export const f = (n: number) => n.toFixed(2);\n"]],
  },
  "sin-new-date-en-pantallas": {
    mal: [["apps/puesto/src/g.tsx", "export const a = new Date();\n"], ["packages/ui/src/h.ts", "export const a = Date.now();\n"]],
    bien: [["apps/puesto/src/i.ts", 'export const a = new Date("2026-01-01T00:00:00Z");\n']],
  },
};

// --- ESLint: [regla, parte del mensaje, [ruta, código malo], [ruta, código bueno]]. ---
const web = "apps/web/src/caso.tsx";
const cliente = "packages/api-cliente/src/caso.ts";
const usaFetch = 'void fetch("/x");\n';
const tauri = 'import { invoke } from "@tauri-apps/api/core";\nvoid invoke;\n';
export const eslint = [
  ["no-restricted-globals", "api-cliente", [web, usaFetch], [cliente, usaFetch]],
  ["no-restricted-globals", "api-cliente", [web, "new XMLHttpRequest();\n"], [cliente, "new XMLHttpRequest();\n"]],
  ["no-restricted-properties", "api-cliente", [web, 'void window.fetch("/x");\n'], [web, "window.focus();\n"]],
  ["no-restricted-imports", "@tauri-apps/api", [web, tauri], [cliente, tauri]],
  ["no-restricted-syntax", "@tauri-apps/api", [web, 'void import("@tauri-apps/api/core");\n'], [web, 'void import("@boticas/ui");\n']],
  ["boticas/limites", "otra app", [web, 'import "../../puesto/src/main";\n'], [web, 'import "@boticas/ui";\n']],
  ["boticas/limites", "paquete no importa", ["packages/ui/src/caso.ts", 'export * from "@boticas/web";\n'], ["packages/ui/src/caso.ts", 'export * from "@boticas/formato";\n']],
  ["boticas/limites", "ui no importa", ["packages/ui/src/caso.ts", 'import "../../api-cliente/src";\n'], [web, 'import "@boticas/api-cliente";\n']],
  [
    "react-hooks/rules-of-hooks", "mismo orden",
    [web, 'import { useState } from "react";\nexport function C({ a }: { a: boolean }) { if (a) useState(0); return null; }\n'],
    [web, 'import { useState } from "react";\nexport function C() { useState(0); return null; }\n'],
  ],
  [
    "react-hooks/exhaustive-deps", "dependencias",
    [web, 'import { useEffect } from "react";\nexport function C({ a }: { a: number }) { useEffect(() => void a, []); return null; }\n'],
    [web, 'import { useEffect } from "react";\nexport function C({ a }: { a: number }) { useEffect(() => void a, [a]); return null; }\n'],
  ],
];
