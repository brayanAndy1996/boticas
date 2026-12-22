use std::fs;
use std::path::Path;
use std::process::Command;

use anyhow::{Context, ensure};

pub fn generar(raiz: &Path, solo_openapi: bool) -> anyhow::Result<String> {
    let paquete = raiz.join("packages/api-cliente");
    let destino = paquete.join("openapi.json");
    fs::create_dir_all(&paquete)
        .and_then(|()| fs::write(&destino, contratos::openapi_json()?))
        .with_context(|| {
            format!(
                "no se pudo escribir {}; revisa que --raiz sea la raíz del repositorio y los permisos",
                destino.display()
            )
        })?;
    if solo_openapi {
        return Ok(format!("Escrito {}", destino.display()));
    }

    let orval = raiz
        .join("node_modules/.bin/orval")
        .canonicalize()
        .context("falta orval; ejecuta `pnpm install --frozen-lockfile` en la raíz")?;
    let estado = Command::new(orval)
        .args(["--config", "orval.config.mjs"])
        .current_dir(&paquete)
        .status()
        .context("no se pudo ejecutar orval; revisa que Node esté instalado")?;
    ensure!(
        estado.success(),
        "orval falló ({estado}); corrige lo que indica arriba en crates/contratos o en orval.config.mjs"
    );
    Ok("Contrato y cliente generados en packages/api-cliente".to_owned())
}
