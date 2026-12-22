#!/usr/bin/env bash
# Instala las herramientas de CI y locales en las versiones de docs/03-arquitectura.md (3.5 y 6.1).
# Idempotente: si la versión ya está, no descarga nada. Sirve en Ubuntu local y en GitHub Actions.
set -euo pipefail

NEXTEST=0.9.152
LLVM_COV=0.9.4
DENY=0.22.3
GITLEAKS=8.30.1
SEMGREP=1.188.0

BIN="${HOME}/.local/bin"
VENV="${HOME}/.local/share/boticas-herramientas/semgrep"
mkdir -p "$BIN"
export PATH="$BIN:${HOME}/.cargo/bin:$PATH"
# semgrep no debe llamar a semgrep.dev (sin red en el entorno y sin telemetría en el CI).
export SEMGREP_ENABLE_VERSION_CHECK=0 SEMGREP_SEND_METRICS=off

say() { printf '[herramientas] %s\n' "$*"; }
version_de() { "$@" 2>/dev/null | grep -Eo '[0-9]+\.[0-9]+\.[0-9]+' | head -1 || true; }

# Rust: cargo install --locked con versión exacta (no se bajan binarios de otros repositorios).
instalar_cargo() { # $1 paquete (cargo-x), $2 versión; se consulta como «cargo x --version»
  local sub="${1#cargo-}"
  if [ "$(version_de cargo "$sub" --version)" = "$2" ]; then say "$1 $2 ya instalado"; return; fi
  say "instalando $1 $2"
  cargo install --locked --version "$2" "$1"
}
if ! command -v rustup >/dev/null 2>&1; then echo "Se necesita rustup" >&2; exit 1; fi
rustup component add llvm-tools-preview >/dev/null
instalar_cargo cargo-nextest "$NEXTEST"
instalar_cargo cargo-llvm-cov "$LLVM_COV"
instalar_cargo cargo-deny "$DENY"

# gitleaks: binario extraído de la imagen oficial de Docker Hub; si no hay Docker, go install.
if [ "$(version_de gitleaks version)" = "$GITLEAKS" ] 2>/dev/null; then
  say "gitleaks $GITLEAKS ya instalado"
elif command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  say "extrayendo gitleaks $GITLEAKS de zricethezav/gitleaks"
  id=$(docker create "zricethezav/gitleaks:v$GITLEAKS")
  docker cp "$id:/usr/bin/gitleaks" "$BIN/gitleaks"
  docker rm "$id" >/dev/null
elif command -v go >/dev/null 2>&1; then
  say "instalando gitleaks $GITLEAKS con go install"
  GOBIN="$BIN" go install "github.com/zricethezav/gitleaks/v8@v$GITLEAKS"
else
  echo "Se necesita Docker (dockerd) o Go para gitleaks" >&2; exit 1
fi

# semgrep: pip en un entorno propio, fuera del repositorio.
if [ "$(version_de semgrep --version)" = "$SEMGREP" ] 2>/dev/null; then
  say "semgrep $SEMGREP ya instalado"
else
  say "instalando semgrep $SEMGREP en $VENV"
  python3 -m venv "$VENV"
  "$VENV/bin/pip" install --quiet "semgrep==$SEMGREP"
  ln -sf "$VENV/bin/semgrep" "$BIN/semgrep"
fi

say "listo: nextest $NEXTEST, llvm-cov $LLVM_COV, deny $DENY, gitleaks $GITLEAKS, semgrep $SEMGREP"
