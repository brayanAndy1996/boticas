import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ROLES } from './limites.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const GUION = path.join(AQUI, 'limites.mjs');
const temporales = [];
const temporal = () => {
  const d = mkdtempSync(path.join(tmpdir(), 'limites-'));
  temporales.push(d);
  return d;
};
after(() => temporales.forEach((d) => rmSync(d, { recursive: true, force: true })));

// Repositorio de ejemplo.
const R = temporal();
for (const d of ['crates/nucleo/src', 'crates/nucleo/tests', 'apps/web/src', 'docs/specs/002-x/holdout']) {
  mkdirSync(path.join(R, d), { recursive: true });
}
writeFileSync(path.join(R, '.ignore'), 'docs/specs/*/holdout/\n');
symlinkSync(path.join(R, 'crates/nucleo/tests'), path.join(R, 'crates/nucleo/src/atajo'));
symlinkSync(path.join(R, 'docs/specs/002-x/holdout'), path.join(R, 'crates/nucleo/src/oculto'));
symlinkSync('../tests/nuevo.rs', path.join(R, 'crates/nucleo/src/colgante.rs'));

function correr(stdin, args = [], raiz = R) {
  const r = spawnSync(process.execPath, [GUION, ...args], {
    input: typeof stdin === 'string' ? stdin : JSON.stringify(stdin),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: raiz },
  });
  assert.equal(r.status, 0, r.stderr);
  if (!r.stdout) return null;
  const s = JSON.parse(r.stdout).hookSpecificOutput;
  assert.equal(s.hookEventName, 'PreToolUse');
  assert.equal(s.permissionDecision, 'deny');
  return s.permissionDecisionReason;
}

const entrada = (rol, tool_name, tool_input) => ({ hook_event_name: 'PreToolUse', cwd: R, agent_type: rol, tool_name, tool_input });
const editar = (rol, f) => correr(entrada(rol, 'Edit', { file_path: f }));
const bash = (rol, command) => correr(entrada(rol, 'Bash', { command }));
const permite = (m, que) => assert.equal(m, null, `${que}: ${m}`);
const deniega = (m, que) => assert.match(m ?? '(permitido)', /^Rol /, que);

const PRUEBA = 'crates/nucleo/tests/a.rs';
const HOLDOUT = 'docs/specs/002-x/holdout/e.md';

const CASOS = {
  arquitecto: {
    si: ['docs/adr/0010-x.md', 'crates/contratos/src/lib.rs', 'crates/puertos/src/lib.rs', 'reglas/semgrep/a.yml', 'CLAUDE.md', '.claude/agents/x.md'],
    no: ['crates/nucleo/src/lib.rs', PRUEBA, HOLDOUT, 'infra/local.sh'],
  },
  backend: {
    si: ['crates/nucleo/src/lib.rs', 'crates/mod-ventas/src/lib.rs', 'crates/bd/migraciones/1.sql', 'crates/bd/migraciones-demo/1.sql', 'apps/puesto/src-tauri/src/main.rs'],
    no: [PRUEBA, HOLDOUT, 'crates/contratos/src/lib.rs', 'apps/web/src/a.tsx', 'apps/puesto/src-tauri/tests/a.rs', 'crates/nucleo/Cargo.toml', '.claude/settings.json'],
  },
  frontend: {
    si: ['apps/web/src/a.tsx', 'apps/puesto/src/a.tsx', 'apps/web/index.html', 'packages/ui/src/b.tsx', 'packages/formato/src/index.ts'],
    no: ['apps/web/src/a.test.tsx', PRUEBA, HOLDOUT, 'apps/puesto/src-tauri/src/main.rs', 'packages/api-cliente/openapi.json', 'apps/web/package.json', 'crates/nucleo/src/lib.rs'],
  },
  tester: {
    si: [PRUEBA, HOLDOUT, 'apps/web/src/a.test.tsx', 'packages/formato/src/a.test.ts', 'pruebas/e2e/a.spec.ts', 'docs/specs/002-x/resultados.md'],
    no: ['crates/nucleo/src/lib.rs', 'apps/web/src/a.tsx', 'crates/nucleo/tests/adversario_a.rs', 'docs/specs/002-x/spec.md'],
  },
  adversario: {
    si: ['crates/nucleo/tests/adversario_a.rs', 'pruebas/aislamiento/a.rs', 'pruebas/sincronizacion/a.rs'],
    no: [PRUEBA, HOLDOUT, 'pruebas/e2e/a.spec.ts', 'crates/nucleo/src/lib.rs'],
  },
  devops: {
    si: ['Cargo.toml', 'infra/local.sh', '.github/workflows/a.yml', 'xtask/src/main.rs', 'crates/bd/Cargo.toml', 'apps/web/package.json', 'docs/specs/ESTADO.md', 'docs/specs/002-x/cierre.md'],
    no: ['crates/nucleo/src/lib.rs', PRUEBA, HOLDOUT, 'xtask/tests/a.rs', 'CLAUDE.md', 'docs/specs/002-x/spec.md', 'apps/web/src/a.tsx'],
  },
};

test('escritura: permitido y denegado para los seis roles', () => {
  assert.deepEqual(Object.keys(CASOS), ROLES);
  for (const [rol, { si, no }] of Object.entries(CASOS)) {
    for (const f of si) permite(editar(rol, f), `${rol} ${f}`);
    for (const f of no) deniega(editar(rol, f), `${rol} ${f}`);
    for (const f of si) permite(correr(entrada(rol, 'Write', { file_path: path.join(R, f) })), `${rol} ${f}`);
  }
});

test('rutas: «..», enlaces, absolutas y fuera del repositorio', () => {
  deniega(editar('backend', 'crates/nucleo/src/../tests/a.rs'), '..');
  deniega(editar('backend', path.join(R, 'crates/nucleo/src/atajo/a.rs')), 'enlace');
  deniega(editar('backend', 'crates/nucleo/src/colgante.rs'), 'enlace colgante');
  deniega(editar('backend', 'crates/nucleo/src/atajo/../src/a.rs/../../tests/a.rs'), 'enlace y ..');
  deniega(correr(entrada('backend', 'Read', { file_path: 'crates/nucleo/src/oculto/e.md' })), 'holdout por enlace');
  deniega(editar('backend', '/etc/hosts'), 'fuera');
  permite(editar('backend', path.join(tmpdir(), 'nota.txt')), 'temporal');
  permite(correr({ ...entrada('backend', 'Edit', { file_path: 'lib.rs' }), cwd: path.join(R, 'crates/nucleo/src') }), 'relativa al cwd');
});

test('lectura y búsqueda de holdout', () => {
  const leer = (rol, f) => correr(entrada(rol, 'Read', { file_path: f }));
  for (const rol of ROLES) {
    const esperado = rol === 'tester' ? permite : deniega;
    esperado(leer(rol, HOLDOUT), `${rol} lee`);
    esperado(correr(entrada(rol, 'Grep', { pattern: 'x', path: 'docs/specs/002-x/holdout' })), `${rol} grep`);
    esperado(correr(entrada(rol, 'Glob', { pattern: 'docs/specs/*/holdout/*' })), `${rol} glob`);
    esperado(correr(entrada(rol, 'Grep', { pattern: 'x', glob: '**' })), `${rol} grep con glob amplio`);
    permite(leer(rol, PRUEBA), `${rol} lee una prueba`);
    permite(correr(entrada(rol, 'Grep', { pattern: 'x' })), `${rol} grep con .ignore`);
    permite(correr(entrada(rol, 'Grep', { pattern: 'x', glob: '*.{rs,md}' })), `${rol} grep por extensión`);
    permite(correr(entrada(rol, 'Glob', { pattern: '**/*.rs' })), `${rol} glob`);
  }
  const sin = temporal();
  mkdirSync(path.join(sin, 'docs/specs/002-x/holdout'), { recursive: true });
  deniega(correr({ ...entrada('backend', 'Grep', { pattern: 'x' }), cwd: sin }, [], sin), 'sin .ignore');
});

test('Bash que nombra un holdout', () => {
  for (const rol of ROLES) {
    const esperado = rol === 'tester' ? permite : deniega;
    esperado(bash(rol, `cat ${HOLDOUT}`), rol);
    esperado(bash(rol, "ls docs/specs/002-x/hold''out"), rol);
  }
});

test('Bash que escribe en una prueba o en producción', () => {
  const sobrePrueba = [
    `echo x > ${PRUEBA}`, `echo x>>${PRUEBA}`, `cat <<'EOF' > ${PRUEBA}\nx\nEOF`, `sed -i 's/a/b/' ${PRUEBA}`,
    `sed -i -e 's/a/b/' ${PRUEBA}`, `rm -rf crates/nucleo/tests`, `rm crates/nucleo/tests/*.rs`, `cd crates/nucleo && rm tests/a.rs`,
    `cp /tmp/x ${PRUEBA}`, `mv ${PRUEBA} /tmp/x`, `echo x | tee ${PRUEBA}`, `bash -c "echo x > ${PRUEBA}"`,
    `git checkout -- ${PRUEBA}`, `git -C crates/nucleo restore tests/a.rs`, `find crates/nucleo/tests -delete`,
    `FOO=1 timeout 5 truncate -s 0 ${PRUEBA}`, `true; touch "$HOME/x/tests/a.rs"`,
  ];
  for (const c of sobrePrueba) for (const rol of ['backend', 'frontend', 'arquitecto', 'devops']) deniega(bash(rol, c), `${rol}: ${c}`);
  permite(bash('tester', `sed -i 's/a/b/' ${PRUEBA}`), 'tester');
  deniega(bash('tester', 'echo x > crates/nucleo/src/lib.rs'), 'tester en producción');
  deniega(bash('adversario', `rm crates/nucleo/tests/*.rs`), 'adversario borra ajenas');
  permite(bash('adversario', `echo x > crates/nucleo/tests/adversario_a.rs`), 'adversario');
  for (const c of ['git reset --hard', 'git stash', 'git commit -m x', 'git apply x.patch']) deniega(bash('backend', c), c);
  for (const c of [
    `cat ${PRUEBA}`, `grep -rn "a > b" crates/nucleo/tests`, 'cargo test -p nucleo 2>&1 | tail -5', 'cargo build > /tmp/salida.log 2>/dev/null',
    'git status && git diff', `cp ${PRUEBA} /tmp/copia.rs`, 'sed -n 1,5p crates/nucleo/tests/a.rs', 'rm -rf target',
    "cat <<'EOF' > crates/nucleo/src/a.rs\nfn f() -> u8 { 1 > 0; rm tests }\nEOF",
  ]) permite(bash('backend', c), c);
});

test('rol: agent_type, --rol y sin rol', () => {
  const e = (agent_type) => entrada(agent_type, 'Edit', { file_path: PRUEBA });
  for (const t of [undefined, 'general-purpose', 'Explore', 'mio:backend']) permite(correr(e(t)), String(t));
  deniega(correr(e(undefined), ['--rol', 'backend']), '--rol');
  deniega(correr(e('general-purpose'), ['--rol', 'backend']), '--rol con otro agent_type');
  permite(correr(e('tester'), ['--rol', 'backend']), 'agent_type manda');
  permite(correr(e(undefined), ['--rol', 'nadie']), 'rol inválido');
});

test('error interno: con rol deniega, sin rol permite', () => {
  for (const mala of [{}, { file_path: 7 }, undefined]) {
    deniega(correr(entrada('backend', 'Edit', mala)), 'con rol');
    permite(correr(entrada('general-purpose', 'Edit', mala)), 'sin rol');
  }
  deniega(correr('no es json', ['--rol', 'tester']), 'con --rol');
  permite(correr('no es json'), 'sin rol');
});

test('las entradas reales registradas tienen los campos que usa el hook', () => {
  const casos = path.join(AQUI, 'casos');
  const vistos = [];
  for (const f of readdirSync(casos)) {
    const e = JSON.parse(readFileSync(path.join(casos, f), 'utf8'));
    vistos.push(e.tool_name);
    const campo = { Bash: 'command', Grep: 'pattern', Glob: 'pattern', NotebookEdit: 'notebook_path' }[e.tool_name] ?? 'file_path';
    assert.equal(typeof e.tool_input[campo], 'string', f);
    assert.equal(typeof e.agent_type, 'string', f);
    // Con un rol, la entrada real se evalúa sin error interno.
    assert.doesNotMatch(correr({ ...e, cwd: R, agent_type: 'tester' }) ?? '', /error interno/, f);
  }
  assert.deepEqual(vistos.sort(), ['Bash', 'Edit', 'Glob', 'Grep', 'NotebookEdit', 'Read', 'Write']);
});

test('--commits: un rango bueno y otros malos', () => {
  const d = temporal();
  const git = (...a) => execFileSync('git', ['-C', d, '-c', 'user.name=p', '-c', 'user.email=p@ejemplo.invalid', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' });
  const commit = (rol, ...archivos) => {
    for (const f of archivos) {
      mkdirSync(path.join(d, path.dirname(f)), { recursive: true });
      writeFileSync(path.join(d, f), `${Math.random()}\n`);
    }
    git('add', '-A');
    git('commit', '-qm', `cambio\n\n${rol ? `Rol: ${rol}\n` : ''}Tarea: T1`);
    return git('rev-parse', 'HEAD').trim();
  };
  git('init', '-q');
  const inicio = commit(null, 'README.md');
  commit('backend', 'crates/nucleo/src/lib.rs');
  commit('tester', 'crates/nucleo/tests/a.rs', 'docs/specs/002-x/tasks.md');
  commit('adversario', 'crates/nucleo/tests/adversario_a.rs');
  commit('devops', 'infra/a.sh');
  const bueno = commit(null, 'crates/nucleo/tests/a.rs');
  const probar = (rango) => spawnSync(process.execPath, [GUION, '--commits', rango], { encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: d } });
  assert.equal(probar(`${inicio}..${bueno}`).status, 0, probar(`${inicio}..${bueno}`).stderr);
  let antes = bueno;
  for (const [rol, f] of [['backend', 'crates/nucleo/tests/a.rs'], ['frontend', 'apps/web/src/a.test.tsx'], ['backend', 'docs/specs/002-x/holdout/e.md'], ['tester', 'crates/nucleo/src/lib.rs'], ['adversario', 'infra/a.sh'], ['inventado', 'a.txt']]) {
    const malo = commit(rol, f);
    const r = probar(`${antes}..${malo}`);
    assert.equal(r.status, 1, `${rol} ${f}: ${r.stderr}`);
    assert.match(r.stderr, new RegExp(rol));
    antes = malo;
  }
  assert.equal(probar('--all').status, 2);
  assert.equal(probar('nada..HEAD').status, 2);
});

test('agentes: campos conocidos, modelo, esfuerzo y hook', () => {
  const dir = path.join(AQUI, '..', 'agents');
  const CAMPOS = ['name', 'description', 'tools', 'disallowedTools', 'model', 'effort', 'hooks', 'permissionMode', 'maxTurns', 'skills', 'memory', 'background', 'isolation', 'color'];
  const ESPERADO = { arquitecto: 'opus high', backend: 'sonnet medium', frontend: 'sonnet medium', tester: 'sonnet medium', adversario: 'opus high', devops: 'haiku medium' };
  for (const rol of ROLES) {
    const texto = readFileSync(path.join(dir, `${rol}.md`), 'utf8');
    const cabecera = /^---\n([\s\S]*?)\n---\n/.exec(texto)?.[1];
    assert.ok(cabecera, rol);
    const campos = Object.fromEntries([...cabecera.matchAll(/^([^\s:#-][^:]*):[ \t]*(.*)$/gm)].map((m) => [m[1], m[2]]));
    for (const c of Object.keys(campos)) assert.ok(CAMPOS.includes(c), `${rol}: campo desconocido «${c}»`);
    assert.equal(campos.name, rol);
    assert.ok(campos.description, rol);
    assert.doesNotMatch(campos.description, /: /, `${rol}: «: » rompe el YAML`);
    assert.equal(`${campos.model} ${campos.effort}`, ESPERADO[rol], rol);
    const claves = [...cabecera.matchAll(/^ +(?:- )?([A-Za-z]+):/gm)].map((m) => m[1]);
    assert.deepEqual(claves, ['PreToolUse', 'matcher', 'hooks', 'type', 'command'], rol);
    assert.ok(cabecera.includes(`limites.mjs" --rol ${rol}'`), rol);
    assert.ok(texto.includes(`Rol: ${rol}`), rol);
  }
});

test('settings.json registra el hook para las siete herramientas', () => {
  const f = path.join(AQUI, '..', 'settings.json');
  assert.ok(existsSync(f));
  const s = JSON.parse(readFileSync(f, 'utf8'));
  const [grupo] = s.hooks.PreToolUse;
  assert.deepEqual(grupo.matcher.split('|').sort(), ['Bash', 'Edit', 'Glob', 'Grep', 'NotebookEdit', 'Read', 'Write']);
  assert.deepEqual(grupo.hooks[0], { type: 'command', command: 'node "$CLAUDE_PROJECT_DIR/.claude/hooks/limites.mjs"' });
});
