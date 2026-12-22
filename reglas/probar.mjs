// Corre los casos de casos.mjs contra los archivos de reglas reales del repositorio.
import { spawnSync } from "node:child_process";
import { randomInt } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as casos from "./casos.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TMP = mkdtempSync(path.join(os.tmpdir(), "boticas-reglas-"));
const fallos = [];
let total = 0;

const anotar = (herramienta, regla, rechaza, acepta) => {
  total += 1;
  const ok = rechaza && acepta;
  console.log(`${ok ? "ok   " : "FALLA"} ${herramienta.padEnd(20)} ${regla}`);
  if (!ok) fallos.push(`${herramienta} ${regla}: ${rechaza ? "" : "el caso malo NO se rechaza. "}${acepta ? "" : "el caso bueno NO se acepta."}`);
};
const escribir = (base, ruta, texto) => {
  const destino = path.join(base, ruta);
  mkdirSync(path.dirname(destino), { recursive: true });
  writeFileSync(destino, texto);
};
const correr = (orden, args, opciones = {}) => {
  const r = spawnSync(orden, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opciones });
  if (r.error) throw r.error;
  return r;
};
const leer = (ruta) => readFileSync(path.join(RAIZ, ruta), "utf8");
const seccion = (texto, nombre) => texto.split(`\n[${nombre}]\n`)[1]?.split(/\n\[/)[0] ?? "";

// --- clippy: una corrida por cada clippy.toml, con un crate temporal fuera del repositorio. ---
function clippy() {
  const manifiesto = leer("Cargo.toml");
  const deps = manifiesto.split("\n").filter((l) => /^(sqlx|chrono) = /.test(l)).join("\n");
  const objetivo = process.env.PROBAR_TARGET_DIR ?? path.join(os.tmpdir(), `boticas-reglas-target-${os.userInfo().uid}`);
  const configs = { raiz: ".", bd: "crates/bd", adaptadores: "crates/adaptadores" };
  for (const [config, carpeta] of Object.entries(configs)) {
    const base = path.join(TMP, `clippy-${config}`);
    escribir(base, "Cargo.toml", `[package]\nname = "reglas-${config}"\nversion = "0.0.0"\nedition = "2024"\n\n[workspace]\n\n[dependencies]\n${deps}\n\n[lints.clippy]\n${seccion(manifiesto, "workspace.lints.clippy")}\n`);
    copyFileSync(path.join(RAIZ, "Cargo.lock"), path.join(base, "Cargo.lock"));
    let lib = "";
    casos.clippy.forEach((c, i) => {
      for (const lado of ["mal", "bien"]) {
        lib += `pub mod ${lado}${i};\n`;
        escribir(base, `src/${lado}${i}.rs`, c[lado]);
      }
    });
    escribir(base, "src/lib.rs", lib);
    const r = correr("cargo", ["clippy", "--offline", "--quiet", "--message-format=json"], {
      cwd: base,
      env: { ...process.env, CLIPPY_CONF_DIR: path.join(RAIZ, carpeta), CARGO_TARGET_DIR: objetivo },
    });
    const avisos = r.stdout.split("\n").filter(Boolean).map((l) => JSON.parse(l))
      .filter((m) => m.reason === "compiler-message").map((m) => m.message);
    const ajenos = avisos.filter((m) => m.level === "error" && !m.code?.code.startsWith("clippy::"));
    if (ajenos.length || !avisos.length) {
      fallos.push(`clippy (${config}) no corrió:\n${ajenos.map((m) => m.rendered).join("") || r.stderr}`);
      continue;
    }
    const de = (archivo) => avisos.filter((m) => m.code?.code.startsWith("clippy::") && m.spans.some((s) => s.is_primary && s.file_name === archivo));
    casos.clippy.forEach((c, i) => {
      const hallados = de(`src/mal${i}.rs`).filter((m) => m.code.code === c.codigo && (!c.ruta || m.message.includes(`\`${c.ruta}\``)));
      const excepcion = c.salvo.includes(config);
      // Las reglas de clippy.toml deben decir en español qué usar; el motivo llega como nota.
      const conMotivo = !c.ruta || hallados.some((m) => m.children.some((h) => /usa|recibe|son|es /.test(h.message)));
      const rechaza = excepcion ? hallados.length === 0 : hallados.length > 0 && conMotivo;
      anotar(`clippy (${config})`, excepcion ? `${c.regla} (excepción: permitido)` : c.regla, rechaza, de(`src/bien${i}.rs`).length === 0);
    });
    // Toda prohibición escrita en el clippy.toml tiene su caso.
    for (const [, ruta] of leer(path.join(carpeta, "clippy.toml")).matchAll(/path = "([^"]+)"/g)) {
      if (!casos.clippy.some((c) => c.ruta === ruta)) fallos.push(`${carpeta}/clippy.toml prohíbe ${ruta} y no hay caso`);
    }
  }
}

// --- semgrep: un solo escaneo de un árbol temporal con las mismas rutas del repositorio. ---
function semgrep() {
  const base = path.join(TMP, "semgrep");
  for (const c of Object.values(casos.semgrep)) for (const [ruta, texto] of [...c.mal, ...c.bien]) escribir(base, ruta, texto);
  copyFileSync(path.join(RAIZ, ".semgrepignore"), path.join(base, ".semgrepignore"));
  const r = correr("semgrep", ["scan", "--config", path.join(RAIZ, "reglas/semgrep"), "--metrics=off", "--json", "--quiet", "."], { cwd: base });
  const salida = JSON.parse(r.stdout);
  if (salida.errors.length) fallos.push(`semgrep: ${salida.errors.map((e) => e.message).join("; ")}`);
  const hallazgos = (ruta) => salida.results.filter((h) => path.normalize(h.path) === ruta).map((h) => h.check_id.split(".").at(-1));
  for (const [id, c] of Object.entries(casos.semgrep)) {
    anotar("semgrep", id, c.mal.every(([ruta]) => hallazgos(ruta).includes(id)), c.bien.every(([ruta]) => hallazgos(ruta).length === 0));
  }
  for (const archivo of readdirSync(path.join(RAIZ, "reglas/semgrep"))) {
    for (const [, id] of leer(`reglas/semgrep/${archivo}`).matchAll(/^\s*- id: (\S+)/gm)) {
      if (!casos.semgrep[id]) fallos.push(`la regla de semgrep ${id} no tiene caso`);
    }
  }
}

// --- ESLint: el código se analiza como si estuviera en la ruta dada, sin escribirlo. ---
async function eslint() {
  const { ESLint } = createRequire(path.join(RAIZ, "package.json"))("eslint");
  const linter = new ESLint({ cwd: RAIZ, overrideConfigFile: path.join(RAIZ, "eslint.config.mjs") });
  const mensajes = async ([ruta, codigo]) => (await linter.lintText(codigo, { filePath: path.join(RAIZ, ruta) }))[0]?.messages ?? [];
  for (const [regla, parte, mal, bien] of casos.eslint) {
    const rechaza = (await mensajes(mal)).some((m) => m.ruleId === regla && m.severity === 2 && m.message.includes(parte));
    anotar("eslint", `${regla} (${parte})`, rechaza, (await mensajes(bien)).every((m) => m.ruleId !== regla && !m.fatal));
  }
}

// --- gitleaks: el secreto falso se arma al ejecutar y se borra con la carpeta temporal. ---
function gitleaks() {
  const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const falso = ["gh", "p_"].join("") + Array.from({ length: 36 }, () => letras[randomInt(letras.length)]).join("");
  const probar = (nombre, texto) => {
    const base = path.join(TMP, nombre);
    escribir(base, "config.txt", texto);
    return correr("gitleaks", ["dir", base, "--config", path.join(RAIZ, ".gitleaks.toml"), "--no-banner", "--redact"]).status;
  };
  anotar("gitleaks", "reglas por defecto (token)", probar("fuga", `token = "${falso}"\n`) === 1, probar("limpio", 'token = "${TOKEN}"\n') === 0);
}

// --- cargo deny: proyectos temporales con dependencias locales. ---
function deny() {
  const paquete = (nombre, extra = 'license = "MIT"') => `[package]\nname = "${nombre}"\nversion = "1.0.0"\nedition = "2024"\n${extra}\n`;
  const proyecto = (nombre, dependencia, crates = []) => {
    const base = path.join(TMP, `deny-${nombre}`);
    escribir(base, "app/Cargo.toml", `${paquete("app", 'publish = false')}\n[dependencies]\n${dependencia}\n\n[workspace]\n`);
    escribir(base, "app/src/lib.rs", "");
    for (const [crate, extra] of crates) {
      escribir(base, `${crate}/Cargo.toml`, paquete(crate, extra));
      escribir(base, `${crate}/src/lib.rs`, "");
    }
    return base;
  };
  const revisar = (base, que) => {
    const manifiesto = path.join(base, "app/Cargo.toml");
    const lock = correr("cargo", ["generate-lockfile", "--offline", "--manifest-path", manifiesto]);
    if (lock.status !== 0) throw new Error(lock.stderr);
    const r = correr("cargo", ["deny", "--offline", "--manifest-path", manifiesto, "--config", path.join(RAIZ, "deny.toml"), "check", que]);
    return { ok: r.status === 0, salida: r.stdout + r.stderr };
  };
  const local = (crate) => `${crate} = { path = "../${crate}", version = "1" }`;
  const bueno = revisar(proyecto("bueno", local("util"), [["util"]]), "bans");
  const buenaLicencia = revisar(proyecto("licencia-buena", local("util"), [["util"]]), "licenses");
  const caso = (regla, que, codigo, base, aceptado = bueno.ok) => {
    const r = revisar(base, que);
    anotar("cargo deny", regla, !r.ok && r.salida.includes(`[${codigo}]`), aceptado);
  };
  caso("licencia no permitida", "licenses", "rejected", proyecto("gpl", local("copia"), [["copia", 'license = "GPL-3.0-only"']]), buenaLicencia.ok);
  caso("prohibido openssl-sys", "bans", "banned", proyecto("openssl", local("openssl-sys"), [["openssl-sys"]]));
  caso("prohibido native-tls", "bans", "banned", proyecto("tls", local("native-tls"), [["native-tls"]]));
  caso("versión comodín", "bans", "wildcard", proyecto("comodin", 'regex = "*"'));

  const repo = path.join(TMP, "repo-git");
  escribir(repo, "Cargo.toml", paquete("externo"));
  escribir(repo, "src/lib.rs", "");
  for (const args of [["init", "-q"], ["add", "."], ["-c", "user.name=x", "-c", "user.email=x@x", "-c", "commit.gpgsign=false", "commit", "-qm", "x"]]) {
    correr("git", args, { cwd: repo });
  }
  const base = proyecto("git", `externo = { git = "file://${repo}" }`);
  correr("cargo", ["generate-lockfile", "--manifest-path", path.join(base, "app/Cargo.toml")]);
  const r = correr("cargo", ["deny", "--offline", "--manifest-path", path.join(base, "app/Cargo.toml"), "--config", path.join(RAIZ, "deny.toml"), "check", "sources"]);
  anotar("cargo deny", "fuente git desconocida", r.status !== 0 && (r.stdout + r.stderr).includes("[source-not-allowed]"), bueno.ok);
}

try {
  for (const [nombre, prueba] of Object.entries({ clippy, semgrep, eslint, gitleaks, deny })) {
    try {
      await prueba();
    } catch (error) {
      fallos.push(`${nombre} no corrió: ${error.message}`);
    }
  }
} finally {
  rmSync(TMP, { recursive: true, force: true });
}
if (fallos.length) {
  console.log(`\n${fallos.length} fallo(s):\n- ${fallos.join("\n- ")}`);
  process.exit(1);
}
console.log(`\n${total} comprobaciones, todas correctas.`);
