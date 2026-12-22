#!/usr/bin/env bash
# Entorno local con Docker Compose.
#   bash infra/local.sh subir   compila, levanta todo y espera a que http://localhost:8088 responda
#   bash infra/local.sh base    solo PostgreSQL 18 con los roles (para las pruebas de Rust)
#   bash infra/local.sh logs    registros de los servicios
#   bash infra/local.sh bajar   apaga; con --datos borra también el volumen
# PUERTO_BASE cambia el puerto local de PostgreSQL (5432 por defecto).
set -euo pipefail

RAIZ="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
cd "$RAIZ"
OBJETIVO="$(realpath -m "${CARGO_TARGET_DIR:-$RAIZ/target}")"
export CONTEXTO_SERVIDOR="$OBJETIVO/imagen"

compose() { docker compose -f "$RAIZ/infra/compose/compose.yaml" "$@"; }

base() {
  compose up -d --wait postgres
  compose run --rm roles >/dev/null
  echo "[local] PostgreSQL listo: DATABASE_URL=postgres://postgres:<clave>@127.0.0.1:${PUERTO_BASE:-5432}/boticas"
}

subir() {
  pnpm install --frozen-lockfile
  pnpm -r build
  cargo build --release --locked -p servidor
  mkdir -p "$CONTEXTO_SERVIDOR"
  cp "$OBJETIVO/release/servidor" "$CONTEXTO_SERVIDOR/servidor"
  compose build servidor migrar
  # Se recrean para no seguir sirviendo una web o un binario anteriores.
  compose up -d --force-recreate
  for _ in $(seq 60); do
    if curl -fsS --max-time 2 http://localhost:8088/api/salud >/dev/null 2>&1; then
      echo "[local] listo en http://localhost:8088/"
      return
    fi
    sleep 1
  done
  echo "[local] /api/salud no respondió 200 en 60 s" >&2
  compose ps -a >&2
  compose logs --tail 50 >&2
  return 1
}

case "${1:-}" in
  subir) subir ;;
  base) base ;;
  logs) compose logs --no-color ;;
  bajar)
    if [ "${2:-}" = "--datos" ]; then compose down -v; else compose down; fi
    ;;
  *)
    echo "uso: bash infra/local.sh subir|base|logs|bajar [--datos]" >&2
    exit 2
    ;;
esac
