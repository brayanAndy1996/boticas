// Límites de carpeta por rol (docs/03-arquitectura.md 3.4). Sin dependencias.
// Hook:    node limites.mjs [--rol <rol>]        entrada PreToolUse por stdin
// Barrera: node limites.mjs --commits A..B       revisa los commits del rango
// Evita errores; no es una barrera de seguridad.
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, readdirSync, readlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROLES = ['arquitecto', 'backend', 'frontend', 'tester', 'adversario', 'devops'];

const GENERADAS = /(^|\/)(target|node_modules|dist|coverage|test-results|playwright-report)(\/|$)/;
const HOLDOUT = /(^|\/)docs\/specs\/[^/]+\/holdout(\/|$)/i;
const PRUEBA = /(^|\/)(crates|xtask|apps)\/(.*\/)?tests(\/|$)|^pruebas(\/|$)|\.(test|spec)\.[cm]?[jt]sx?$/;

const PERMITIDO = {
  arquitecto: [/^crates\/(contratos|puertos)\/src(\/|$)/, /^(reglas|\.claude|docs)(\/|$)/, /^CLAUDE\.md$/],
  backend: [
    /^crates\/(nucleo|bd|adaptadores|servidor|puesto-nucleo|puesto-sim|mod-[^/]+)\/src(\/|$)/,
    /^crates\/bd\/migraciones(-demo)?(\/|$)/,
    /^apps\/puesto\/src-tauri(\/(?!(.*\/)?(package\.json|Cargo\.toml|Cargo\.lock)$)|$)/,
  ],
  frontend: [
    /^apps\/(web|puesto)(?!\/src-tauri(\/|$))(\/(?!(.*\/)?package\.json$)|$)/,
    /^packages\/(ui|formato)(\/(?!(.*\/)?package\.json$)|$)/,
  ],
  tester: [/^docs\/specs\/[^/]+\/resultados\.md$/],
  adversario: [],
  devops: [
    // Archivos de la raíz (no las carpetas) salvo CLAUDE.md.
    /^(?!(crates|apps|packages|pruebas|docs|reglas|CLAUDE\.md|\.claude)$)[^/]+$/,
    /^(\.cargo|\.github|xtask|infra)(\/|$)/,
    /^crates\/[^/]+\/(Cargo\.toml|clippy\.toml)$/,
    /^(apps|packages)\/([^/]+\/)*package\.json$/,
    /^apps\/puesto\/src-tauri\/Cargo\.(toml|lock)$/,
    /^docs\/specs\/[^/]+\/(tasks|cierre|resultados)\.md$/,
    /^docs\/specs\/(ESTADO|HALLAZGOS|METRICAS)\.md$/,
  ],
};

export function puedeEscribir(rol, rel) {
  if (HOLDOUT.test(rel)) return rol === 'tester';
  if (GENERADAS.test(rel)) return true;
  if (PRUEBA.test(rel)) {
    const base = path.posix.basename(rel);
    const adversarial = base.startsWith('adversario_');
    if (rol === 'tester') return !adversarial;
    if (rol === 'adversario') {
      return adversarial || base === 'tests' || /^pruebas\/(sincronizacion|aislamiento)(\/|$)/.test(rel);
    }
    return false;
  }
  return PERMITIDO[rol].some((r) => r.test(rel));
}

// ---------- rutas ----------

// Resuelve como el sistema: cada enlace se sigue antes de aplicar el siguiente «..».
function fisica(absoluta) {
  let actual = path.parse(absoluta).root;
  const partes = absoluta.slice(actual.length).split(/[\\/]+/);
  let saltos = 0;
  while (partes.length) {
    const p = partes.shift();
    if (p === '' || p === '.') continue;
    if (p === '..') { actual = path.dirname(actual); continue; }
    const siguiente = path.join(actual, p);
    let enlace = false;
    try { enlace = lstatSync(siguiente).isSymbolicLink(); } catch (e) {
      if (e.code !== 'ENOENT' && e.code !== 'ENOTDIR') throw e;
    }
    if (!enlace) { actual = siguiente; continue; }
    if (++saltos > 40) throw new Error('demasiados enlaces');
    const destino = readlinkSync(siguiente);
    if (path.isAbsolute(destino)) actual = path.parse(destino).root;
    partes.unshift(...destino.slice(path.isAbsolute(destino) ? actual.length : 0).split(/[\\/]+/));
  }
  return actual;
}

// Las dos lecturas posibles de una ruta: «..» textual primero, y enlaces primero.
function variantes(ruta, base) {
  const cruda = path.isAbsolute(ruta) ? ruta : `${base}${path.sep}${ruta}`;
  return [...new Set([fisica(path.resolve(cruda)), fisica(cruda)])];
}

const posix = (p) => p.split(path.sep).join('/');

function relativa(raiz, abs) {
  const rel = path.relative(raiz, abs);
  if (rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) return null;
  return posix(rel);
}

const dentro = (abs, dir) => abs === dir || abs.startsWith(dir + path.sep);

function motivoEscritura(rol, ruta, ctx) {
  for (const abs of variantes(ruta, ctx.cwd)) {
    const rel = relativa(ctx.raiz, abs);
    if (rel === null) {
      if (HOLDOUT.test(posix(abs)) && rol !== 'tester') return `holdout/ es solo del tester: ${ruta}`;
      if ([tmpdir(), '/tmp', '/dev'].some((d) => dentro(abs, path.resolve(d)))) continue;
      return `${rol} no escribe fuera del repositorio ni de la carpeta temporal: ${ruta}`;
    }
    if (!puedeEscribir(rol, rel)) return `${rol} no puede escribir en «${rel || '.'}» (docs/03-arquitectura.md 3.4)`;
  }
  return null;
}

function motivoLectura(rol, ruta, ctx) {
  if (rol === 'tester') return null;
  const oculta = variantes(ruta, ctx.cwd).some((a) => HOLDOUT.test(posix(a)));
  return oculta ? `holdout/ es solo del tester: ${ruta}` : null;
}

// ---------- búsquedas ----------

function hayHoldoutBajo(dir, raiz) {
  const specs = path.join(raiz, 'docs', 'specs');
  let carpetas;
  try { carpetas = readdirSync(specs); } catch (e) {
    if (e.code === 'ENOENT') return false;
    throw e;
  }
  return carpetas.some((s) => {
    const h = path.join(specs, s, 'holdout');
    try { lstatSync(h); } catch { return false; }
    return dentro(h, dir);
  });
}

function ignoraHoldout(raiz) {
  try {
    return readFileSync(path.join(raiz, '.ignore'), 'utf8').split(/\r?\n/).includes('docs/specs/*/holdout/');
  } catch { return false; }
}

function motivoBusqueda(rol, herramienta, e, ctx) {
  if (rol === 'tester') return null;
  const globs = herramienta === 'Glob' ? [e.pattern] : [e.glob];
  if ([...globs, e.path].some((v) => /holdout/i.test(v ?? ''))) return 'holdout/ es solo del tester';
  const base = e.path ?? ctx.cwd;
  const motivo = motivoLectura(rol, base, ctx);
  if (motivo || herramienta === 'Glob') return motivo; // Glob solo lista nombres.
  // Grep muestra contenido: ripgrep salta holdout/ por .ignore, salvo que un glob lo reincluya.
  if (!variantes(base, ctx.cwd).some((a) => hayHoldoutBajo(a, ctx.raiz))) return null;
  if (!ignoraHoldout(ctx.raiz)) return 'la búsqueda abarca holdout/; acota «path» a la carpeta que necesitas';
  if (e.glob && !/\.[A-Za-z0-9{},]+$/.test(e.glob)) {
    return 'ese «glob» puede reincluir holdout/; usa uno con extensión (p. ej. *.rs) o acota «path»';
  }
  return null;
}

// ---------- Bash ----------

// Separa en órdenes: { palabras, escribe: [destinos de redirección] }.
function ordenes(texto) {
  // Quita el cuerpo de los heredoc (salvo si alimentan a un intérprete de órdenes).
  const lineas = [];
  let fin = null;
  for (const linea of texto.split('\n')) {
    if (fin) { if (linea.trim() === fin) fin = null; continue; }
    lineas.push(linea);
    const m = /(?<!<)<<-?(?!<)\s*\\?['"]?([A-Za-z_]\w*)['"]?/.exec(linea);
    if (m && !/\b(ba|z)?sh\b[^|;&]*<</.test(linea)) fin = m[1];
  }
  const s = lineas.join('\n').replace(/\\\n/g, '');
  const salida = [];
  let orden = { palabras: [], escribe: [] };
  let palabra = null;
  let destino = null; // 'escribe' | 'omite'
  const cierraPalabra = () => {
    if (palabra === null) return;
    if (destino === 'escribe') orden.escribe.push(palabra);
    else if (destino !== 'omite') orden.palabras.push(palabra);
    palabra = null;
    destino = null;
  };
  const cierraOrden = () => {
    cierraPalabra();
    if (orden.palabras.length || orden.escribe.length) salida.push(orden);
    orden = { palabras: [], escribe: [] };
    destino = null;
  };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "'") {
      const j = s.indexOf("'", i + 1);
      const k = j < 0 ? s.length : j;
      palabra = (palabra ?? '') + s.slice(i + 1, k);
      i = k;
    } else if (c === '"') {
      palabra ??= '';
      for (i++; i < s.length && s[i] !== '"'; i++) {
        if (s[i] === '\\' && '"\\$`'.includes(s[i + 1])) i++;
        palabra += s[i];
      }
    } else if (c === '\\') {
      palabra = (palabra ?? '') + (s[++i] ?? '');
    } else if (c === ' ' || c === '\t') {
      cierraPalabra();
    } else if (c === '#' && palabra === null) {
      while (i + 1 < s.length && s[i + 1] !== '\n') i++;
    } else if (c === '>' || (c === '&' && s[i + 1] === '>')) {
      if (palabra !== null && /^\d+$/.test(palabra)) palabra = null;
      cierraPalabra();
      if (c === '&') i++;
      if (s[i + 1] === '>' || s[i + 1] === '|') i++;
      if (s[i + 1] === '&' && /[\d-]/.test(s[i + 2] ?? '')) { i += 2; continue; }
      if (s[i + 1] === '&') i++;
      destino = 'escribe';
    } else if (c === '<') {
      cierraPalabra();
      while (s[i + 1] === '<') i++;
      if (s[i + 1] !== '(') destino = 'omite';
    } else if (';&|()\n`'.includes(c)) {
      cierraOrden();
    } else {
      palabra = (palabra ?? '') + c;
    }
  }
  cierraOrden();
  return salida;
}

const PREFIJOS = new Set(['sudo', 'env', 'command', 'nice', 'nohup', 'time', 'timeout', 'xargs', 'exec', 'then', 'do', 'else', 'if', 'while', '!', '{']);
const GIT_SOLO_DEVOPS = new Set(['commit', 'push', 'reset', 'stash', 'clean', 'apply', 'am', 'merge', 'rebase', 'revert', 'cherry-pick', 'pull', 'switch']);

const sinOpciones = (args) => args.filter((a) => !a.startsWith('-'));

// Destinos que una orden modifica. Lanza { motivo } si no se permite sin mirar rutas.
function destinos(nombre, args, rol) {
  const libres = sinOpciones(args);
  const opcion = (...n) => args.flatMap((a, i) => {
    if (n.includes(a)) return [args[i + 1]];
    const largo = n.find((o) => o.startsWith('--') && a.startsWith(`${o}=`));
    return largo ? [a.slice(largo.length + 1)] : [];
  }).filter(Boolean);
  switch (nombre) {
    case 'rm': case 'rmdir': case 'mkdir': case 'touch': case 'tee': case 'unlink': case 'shred': case 'mv':
      return libres;
    case 'truncate':
      return libres.filter((a) => !/^[+<>/%]?\d+[KMGTkB]*$/.test(a));
    case 'cp': case 'install': case 'ln': case 'rsync': {
      const t = opcion('-t', '--target-directory');
      return t.length ? t : libres.slice(-1);
    }
    case 'chmod': case 'chown': case 'chgrp':
      return libres.slice(1);
    case 'dd':
      return args.filter((a) => a.startsWith('of=')).map((a) => a.slice(3));
    case 'sed': case 'perl': {
      if (!args.some((a) => /^-[a-zA-Z]*i|^--in-place/.test(a))) return [];
      const conGuion = args.some((a) => /^-[a-zA-Z]*[eEf]$|^--(expression|file)/.test(a));
      const resto = args.filter((a, i) => !a.startsWith('-') && !/^-[a-zA-Z]*[eEf]$/.test(args[i - 1] ?? ''));
      return conGuion ? resto : resto.slice(1);
    }
    case 'curl': return opcion('-o', '--output');
    case 'wget': return opcion('-O', '--output-document');
    case 'sort': return opcion('-o', '--output');
    case 'patch':
      if (rol !== 'devops') throw { motivo: `${rol} no aplica parches; edita con Edit o Write` };
      return [];
    case 'find': {
      const borra = args.includes('-delete')
        || args.some((a, i) => /^-(exec|execdir|ok)$/.test(a) && /^(rm|mv|sed|truncate|tee)$/.test(args[i + 1] ?? ''));
      if (!borra) return [];
      const fin = args.findIndex((a) => /^[-(!]/.test(a));
      const dirs = args.slice(0, fin < 0 ? args.length : fin);
      return dirs.length ? dirs : ['.'];
    }
    default: return [];
  }
}

function motivoBash(rol, texto, ctx, profundidad = 0) {
  if (rol !== 'tester' && /holdout/i.test(texto.replace(/['"\\]/g, ''))) {
    return 'la orden nombra holdout/, que es solo del tester';
  }
  let cwd = ctx.cwd;
  for (const { palabras, escribe } of ordenes(texto)) {
    let p = [...palabras];
    while (p.length && (PREFIJOS.has(p[0]) || /^\w+=/.test(p[0]) || /^(-|\d)/.test(p[0]))) p.shift();
    const nombre = p.length ? path.posix.basename(p[0]) : '';
    let args = p.slice(1);
    const aqui = { ...ctx, cwd };

    if (/^(ba|z)?sh$/.test(nombre) && profundidad < 3) {
      const i = args.findIndex((a) => /^-[a-z]*c$/.test(a));
      if (i >= 0 && args[i + 1]) {
        const m = motivoBash(rol, args[i + 1], aqui, profundidad + 1);
        if (m) return m;
      }
    }

    let objetivos = [...escribe];
    if (nombre === 'git') {
      let base = cwd;
      while (args[0]?.startsWith('-')) {
        if (args[0] === '-C') base = path.resolve(base, args[1] ?? '.');
        args = args.slice(args[0] === '-C' || args[0] === '-c' ? 2 : 1);
      }
      const [sub, ...resto] = args;
      if (rol !== 'devops' && GIT_SOLO_DEVOPS.has(sub)) return `«git ${sub}» no es del rol ${rol}: lo hace el orquestador`;
      if (['checkout', 'restore', 'rm', 'mv'].includes(sub)) {
        for (const o of sinOpciones(resto)) {
          const m = motivoEscritura(rol, o, { ...ctx, cwd: base });
          if (m) return m;
        }
      }
    } else {
      objetivos = objetivos.concat(destinos(nombre, args, rol));
    }

    for (let o of objetivos) {
      o = o.replace(/^\$\{?(CLAUDE_PROJECT_DIR)\}?/, ctx.raiz);
      if (/\$/.test(o)) {
        // Variable sin valor conocido: solo se frena si lo visible apunta a una prueba.
        if (rol !== 'tester' && rol !== 'adversario' && /(^|\/)(tests|pruebas)\/|\.(test|spec)\./.test(o)) {
          return `${rol} no puede escribir en una prueba: ${o}`;
        }
        continue;
      }
      const m = motivoEscritura(rol, o, aqui);
      if (m) return m;
    }

    if ((nombre === 'cd' || nombre === 'pushd') && args[0] && !args[0].includes('$')) cwd = path.resolve(cwd, args[0]);
  }
  return null;
}

// ---------- decisión ----------

const texto = (v, campo) => {
  if (typeof v !== 'string' || !v) throw new Error(`falta tool_input.${campo}`);
  return v;
};

export function rolDe(entrada, argv = []) {
  if (ROLES.includes(entrada?.agent_type)) return entrada.agent_type;
  const i = argv.indexOf('--rol');
  return i >= 0 && ROLES.includes(argv[i + 1]) ? argv[i + 1] : null;
}

// Devuelve el motivo del rechazo, o null si se permite.
export function revisar(entrada, rol, raizRepo) {
  const raiz = fisica(path.resolve(raizRepo));
  const e = entrada.tool_input;
  const ctx = { raiz, cwd: entrada.cwd ?? raiz };
  switch (entrada.tool_name) {
    case 'Edit': case 'Write':
      return motivoEscritura(rol, texto(e.file_path, 'file_path'), ctx);
    case 'NotebookEdit':
      return motivoEscritura(rol, texto(e.notebook_path, 'notebook_path'), ctx);
    case 'Read':
      return motivoLectura(rol, texto(e.file_path, 'file_path'), ctx);
    case 'Grep': case 'Glob':
      texto(e.pattern, 'pattern');
      return motivoBusqueda(rol, entrada.tool_name, e, ctx);
    case 'Bash':
      return motivoBash(rol, texto(e.command, 'command'), ctx);
    default:
      return null;
  }
}

// ---------- segunda barrera ----------

export function revisarCommits(rango, dir) {
  const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!rango || rango.startsWith('-') || !rango.includes('..')) throw new Error('uso: --commits A..B');
  const fallos = [];
  for (const hash of git('rev-list', '--reverse', '--no-merges', rango, '--').split('\n').filter(Boolean)) {
    const roles = [...git('log', '-1', '--format=%B', hash).matchAll(/^Rol:[ \t]*(.*)$/gm)].map((m) => m[1].trim());
    if (!roles.length) continue; // commits de personas o del orquestador
    const archivos = git('diff-tree', '--root', '--no-commit-id', '--name-only', '--no-renames', '-r', '-z', hash)
      .split('\0').filter(Boolean);
    for (const rol of roles) {
      if (!ROLES.includes(rol) && rol !== 'orquestador') {
        fallos.push(`${hash.slice(0, 9)}: rol desconocido «${rol}»`);
        continue;
      }
      for (const f of archivos) {
        const prueba = PRUEBA.test(f) || HOLDOUT.test(f);
        const mal = (rol === 'backend' || rol === 'frontend') ? prueba
          : (rol === 'tester' || rol === 'adversario') ? !prueba && !f.startsWith('docs/')
            : false;
        if (mal) fallos.push(`${hash.slice(0, 9)}: Rol ${rol} toca ${f}`);
      }
    }
  }
  return fallos;
}

// ---------- programa ----------

function principal(argv) {
  const raiz = process.env.CLAUDE_PROJECT_DIR
    || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  const i = argv.indexOf('--commits');
  if (i >= 0) {
    try {
      const fallos = revisarCommits(argv[i + 1], raiz);
      for (const f of fallos) console.error(f);
      process.exitCode = fallos.length ? 1 : 0;
    } catch (e) {
      console.error(`limites: ${e.message}`);
      process.exitCode = 2;
    }
    return;
  }
  let rol = rolDe(null, argv);
  let motivo = null;
  try {
    const entrada = JSON.parse(readFileSync(0, 'utf8'));
    rol = rolDe(entrada, argv);
    if (rol) motivo = revisar(entrada, rol, raiz);
  } catch (e) {
    if (rol) motivo = `error interno del hook de límites (${e.message}); para y avisa al orquestador`;
  }
  if (motivo) {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: `Rol ${rol}: ${motivo}`,
      },
    }));
  }
}

if (process.argv[1] && fisica(path.resolve(process.argv[1])) === fisica(fileURLToPath(import.meta.url))) {
  principal(process.argv.slice(2));
}
