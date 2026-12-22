use std::fs;
use std::path::Path;

use anyhow::{Context, bail, ensure};
use regex::Regex;

const MIGRACIONES: &str = "crates/bd/migraciones";

/// Devuelve (nombre sin `mod-`, esquema).
fn normalizar(nombre: &str) -> anyhow::Result<(String, String)> {
    let modulo = nombre.strip_prefix("mod-").unwrap_or(nombre);
    let valido = Regex::new(r"^[a-z][a-z0-9]*(-[a-z0-9]+)*$")?;
    ensure!(
        valido.is_match(modulo),
        "nombre de módulo no válido: `{nombre}`; usa minúsculas, números y guiones, p. ej. `venta`"
    );
    Ok((modulo.to_owned(), modulo.replace('-', "_")))
}

fn rellenar(plantilla: &str, modulo: &str, esquema: &str) -> String {
    plantilla
        .replace("{{modulo}}", modulo)
        .replace("{{esquema}}", esquema)
        .replace("{{crate}}", &format!("mod_{esquema}"))
}

fn escribir(ruta: &Path, texto: &str) -> anyhow::Result<()> {
    ensure!(
        !ruta.exists(),
        "{} ya existe; bórralo o elige otro nombre",
        ruta.display()
    );
    let padre = ruta.parent().context("ruta sin carpeta")?;
    fs::create_dir_all(padre)
        .and_then(|()| fs::write(ruta, texto))
        .with_context(|| format!("no se pudo escribir {}; revisa permisos", ruta.display()))
}

/// Siguiente número de versión, con el ancho de los existentes.
fn siguiente_version(raiz: &Path) -> anyhow::Result<String> {
    let (mut mayor, mut ancho) = (0_u64, 4_usize);
    // `migraciones-demo` lleva su propio registro y no cuenta.
    if let Ok(entradas) = fs::read_dir(raiz.join(MIGRACIONES)) {
        for entrada in entradas {
            let nombre = entrada?.file_name().to_string_lossy().into_owned();
            let digitos: String = nombre.chars().take_while(char::is_ascii_digit).collect();
            if let Ok(version) = digitos.parse::<u64>() {
                mayor = mayor.max(version);
                ancho = ancho.max(digitos.len());
            }
        }
    }
    Ok(format!("{:0ancho$}", mayor + 1))
}

pub fn nuevo(raiz: &Path, nombre: &str) -> anyhow::Result<String> {
    let (modulo, esquema) = normalizar(nombre)?;
    let carpeta = raiz.join(format!("crates/mod-{modulo}"));
    ensure!(
        !carpeta.exists(),
        "{} ya existe; elige otro nombre o usa `nueva-migracion`",
        carpeta.display()
    );

    // Se prepara el Cargo.toml antes de escribir nada, para no dejar un módulo a medias.
    let ruta_cargo = raiz.join("Cargo.toml");
    let mut cargo = fs::read_to_string(&ruta_cargo)
        .with_context(|| format!("no se pudo leer {}; revisa --raiz", ruta_cargo.display()))?;
    let miembros = Regex::new(r"(?m)^members\s*=\s*\[[^\]]*")?
        .find(&cargo)
        .context("Cargo.toml no tiene `members = [...]` en [workspace]; agrégalo")?
        .end();
    let antes = cargo[..miembros].trim_end();
    let coma = if antes.ends_with(['[', ',']) { "" } else { "," };
    cargo = format!(
        "{antes}{coma}\n    \"crates/mod-{modulo}\",\n{}",
        &cargo[miembros..]
    );
    let seccion = "[workspace.dependencies]\n";
    if cargo.contains(seccion) {
        cargo = cargo.replacen(
            seccion,
            &format!("{seccion}mod-{modulo} = {{ path = \"crates/mod-{modulo}\" }}\n"),
            1,
        );
    }

    let version = siguiente_version(raiz)?;
    for (ruta, plantilla) in [
        (
            carpeta.join("Cargo.toml"),
            include_str!("../plantillas/modulo/Cargo.toml.plantilla"),
        ),
        (
            carpeta.join("src/lib.rs"),
            include_str!("../plantillas/modulo/lib.rs.plantilla"),
        ),
        (
            carpeta.join("tests/ejemplo.rs"),
            include_str!("../plantillas/modulo/ejemplo.rs.plantilla"),
        ),
        (
            raiz.join(format!("{MIGRACIONES}/{version}_{esquema}__inicial.sql")),
            include_str!("../plantillas/modulo/inicial.sql.plantilla"),
        ),
    ] {
        escribir(&ruta, &rellenar(plantilla, &modulo, &esquema))?;
    }
    fs::write(&ruta_cargo, cargo).context("no se pudo actualizar Cargo.toml; revisa permisos")?;
    Ok(format!(
        "Creado crates/mod-{modulo} (esquema {esquema}, migración {version}). Ejecuta `cargo build -p mod-{modulo}` para actualizar Cargo.lock."
    ))
}

pub fn nueva_migracion(raiz: &Path, modulo: &str, descripcion: &str) -> anyhow::Result<String> {
    let (modulo, esquema) = normalizar(modulo)?;
    if !raiz.join(format!("crates/mod-{modulo}")).is_dir() {
        bail!("no existe crates/mod-{modulo}; créalo con `cargo xtask nuevo-modulo {modulo}`");
    }
    ensure!(
        Regex::new(r"^[a-z0-9]+([_-][a-z0-9]+)*$")?.is_match(descripcion),
        "descripción no válida: usa minúsculas sin tildes, números y guiones, p. ej. `agregar-precio`"
    );
    let version = siguiente_version(raiz)?;
    let relativa = format!(
        "{MIGRACIONES}/{version}_{esquema}__{}.sql",
        descripcion.replace('-', "_")
    );
    let texto = rellenar(
        include_str!("../plantillas/migracion.sql.plantilla"),
        &modulo,
        &esquema,
    )
    .replace("{{descripcion}}", descripcion);
    escribir(&raiz.join(&relativa), &texto)?;
    Ok(format!("Creada {relativa}"))
}
