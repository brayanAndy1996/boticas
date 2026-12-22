//! `verificar-limites` (convención 10).
//!
//! Límites de la revisión de SQL, que es de texto y no entiende SQL ni Rust:
//! - solo ve referencias calificadas (`esquema.tabla` o `SCHEMA esquema`) a esquemas
//!   conocidos: los de la sección 3.2, `demo`, `public` y los de cada `crates/mod-*`;
//! - no ve tablas sin calificar, nombres armados al ejecutar (`format!`, `concat!`) ni SQL
//!   dentro de literales de SQL (`EXECUTE '...'`);
//! - un alias o un texto de Rust con forma `esquema.algo` de otro módulo se marca igual;
//! - en `crates/bd/migraciones/`, el dueño sale del nombre `NNNN_<esquema>__<desc>.sql`;
//!   sin ese nombre es de `bd` y puede usar `plataforma`, la base común;
//! - no se revisa `migraciones-demo/`.
//!
//! De las dependencias se revisan las normales y de compilación, no las de desarrollo.

use std::collections::BTreeSet;
use std::fs;
use std::path::Path;
use std::process::Command;

use anyhow::{Context, bail, ensure};
use regex::Regex;
use serde::Deserialize;
use walkdir::WalkDir;

const ESQUEMAS: [&str; 10] = [
    "plataforma",
    "identidad",
    "catalogo",
    "inventario",
    "venta",
    "comprobantes",
    "cumplimiento",
    "sincronizacion",
    "demo",
    "public",
];

#[derive(Deserialize)]
struct Metadatos {
    packages: Vec<Paquete>,
}

#[derive(Deserialize)]
struct Paquete {
    name: String,
    manifest_path: String,
    dependencies: Vec<Dependencia>,
}

#[derive(Deserialize)]
struct Dependencia {
    name: String,
    kind: Option<String>,
}

/// Paquetes internos que puede usar cada crate. `None`: crate sin regla escrita.
fn permitidas(nombre: &str) -> Option<&'static [&'static str]> {
    Some(match nombre {
        "nucleo" => &[],
        "contratos" => &["nucleo"],
        "puertos" => &["nucleo", "contratos"],
        "adaptadores" => &["nucleo", "contratos", "puertos"],
        "bd" => &["nucleo", "contratos", "puertos"],
        // Un módulo usa además la interfaz pública de otros módulos.
        n if n.starts_with("mod-") => &["nucleo", "contratos", "puertos", "bd", "mod-"],
        "servidor" => &[
            "nucleo",
            "contratos",
            "puertos",
            "adaptadores",
            "bd",
            "mod-",
        ],
        "puesto-nucleo" => &["nucleo", "contratos", "puertos", "adaptadores"],
        "puesto-sim" => &[
            "nucleo",
            "contratos",
            "puertos",
            "adaptadores",
            "puesto-nucleo",
        ],
        "xtask" => &["contratos"],
        _ => return None,
    })
}

fn metadatos(raiz: &Path) -> anyhow::Result<Metadatos> {
    let salida = Command::new(std::env::var_os("CARGO").unwrap_or_else(|| "cargo".into()))
        .args(["metadata", "--format-version=1", "--no-deps"])
        .arg("--manifest-path")
        .arg(raiz.join("Cargo.toml"))
        .output()
        .context("no se pudo ejecutar cargo; revisa que esté instalado")?;
    ensure!(
        salida.status.success(),
        "`cargo metadata` falló; corrige el Cargo.toml que señala:\n{}",
        String::from_utf8_lossy(&salida.stderr)
    );
    serde_json::from_slice(&salida.stdout).context("salida inesperada de `cargo metadata`")
}

fn revisar_dependencias(paquetes: &[Paquete], fallos: &mut Vec<String>) {
    let internos: BTreeSet<&str> = paquetes.iter().map(|p| p.name.as_str()).collect();
    for paquete in paquetes {
        let nombre = paquete.name.as_str();
        let Some(lista) = permitidas(nombre) else {
            fallos.push(format!(
                "el crate `{nombre}` no tiene regla de dependencias: agrégala en xtask/src/limites.rs"
            ));
            continue;
        };
        for dep in &paquete.dependencies {
            if dep.kind.as_deref() == Some("dev") {
                continue;
            }
            let otra = dep.name.as_str();
            let permitida =
                lista.contains(&otra) || (otra.starts_with("mod-") && lista.contains(&"mod-"));
            if internos.contains(otra) && !permitida {
                fallos.push(format!(
                    "`{nombre}` no puede depender de `{otra}`: quítala de su Cargo.toml (permitidas: {})",
                    if lista.is_empty() {
                        "ninguna".to_owned()
                    } else {
                        lista.join(", ")
                    }
                ));
            }
            if nombre == "nucleo"
                && ["sqlx", "rusqlite", "tokio", "axum", "object_store"].contains(&otra)
            {
                fallos.push(format!(
                    "`nucleo` no lee ni escribe nada: quita `{otra}` y muévelo a `adaptadores` o `bd`"
                ));
            }
        }
    }
}

/// Literales de texto de un archivo Rust, con su línea.
fn literales_rust(texto: &str) -> anyhow::Result<Vec<(usize, String)>> {
    // El orden importa: comentarios y caracteres se consumen para no abrir textos falsos.
    let piezas = Regex::new(concat!(
        r"(?s)//[^\n]*",
        r"|/\*.*?\*/",
        r#"|\bb?r"(?P<r0>[^"]*)""#,
        r##"|\bb?r#"(?P<r1>.*?)"#"##,
        r###"|\bb?r##"(?P<r2>.*?)"##"###,
        r#"|'(?:\\.[^']*|[^\\'])'"#,
        r#"|"(?P<s>(?:\\.|[^"\\])*)""#,
    ))?;
    Ok(piezas
        .captures_iter(texto)
        .filter_map(|c| {
            let m = ["r0", "r1", "r2", "s"].iter().find_map(|g| c.name(g))?;
            let linea = texto[..m.start()].matches('\n').count() + 1;
            Some((linea, m.as_str().to_owned()))
        })
        .collect())
}

/// Borra comentarios y literales de SQL conservando los saltos de línea.
fn limpiar_sql(sql: &str) -> anyhow::Result<String> {
    let ruido = Regex::new(r"(?s)--[^\n]*|/\*.*?\*/|'(?:''|[^'])*'")?;
    Ok(ruido
        .replace_all(sql, |c: &regex::Captures<'_>| {
            "\n".repeat(c[0].matches('\n').count())
        })
        .into_owned())
}

struct Revision {
    referencia: Regex,
}

impl Revision {
    fn nueva(esquemas: &BTreeSet<String>) -> anyhow::Result<Self> {
        let lista = esquemas.iter().cloned().collect::<Vec<_>>().join("|");
        Ok(Self {
            referencia: Regex::new(&format!(
                r#"(?i)(?:\b(?P<a>{lista})"?\s*\.\s*"?[a-z_*]|\bSCHEMA\s+(?:IF\s+(?:NOT\s+)?EXISTS\s+)?"?(?P<b>{lista})\b)"#
            ))?,
        })
    }

    fn sql(
        &self,
        sql: &str,
        linea_base: usize,
        dueno: Option<&str>,
        donde: &str,
        fallos: &mut Vec<String>,
    ) -> anyhow::Result<()> {
        // La función de la empresa en curso es de `bd` y la usa toda política.
        let limpio = limpiar_sql(sql)?.replace("plataforma.empresa_actual()", "");
        for captura in self.referencia.captures_iter(&limpio) {
            let Some(m) = captura.name("a").or_else(|| captura.name("b")) else {
                continue;
            };
            let esquema = m.as_str().to_lowercase();
            if dueno == Some(esquema.as_str()) {
                continue;
            }
            let linea = linea_base + limpio[..m.start()].matches('\n').count();
            let arreglo = match dueno {
                Some(propio) => format!(
                    "usa solo `{propio}` y pide el resto a la interfaz pública de `mod-{}`",
                    esquema.replace('_', "-")
                ),
                None => {
                    "nombra la migración NNNN_<esquema>__<descripcion>.sql, con el esquema que toca"
                        .to_owned()
                }
            };
            fallos.push(format!(
                "{donde}:{linea}: nombra el esquema ajeno `{esquema}`; {arreglo}"
            ));
        }
        Ok(())
    }
}

fn leer(ruta: &Path) -> anyhow::Result<String> {
    fs::read_to_string(ruta)
        .with_context(|| format!("no se pudo leer {}; revisa que sea UTF-8", ruta.display()))
}

fn revisar_sql(raiz: &Path, paquetes: &[Paquete], fallos: &mut Vec<String>) -> anyhow::Result<()> {
    let modulos: Vec<(String, &Paquete)> = paquetes
        .iter()
        .filter_map(|p| Some((p.name.strip_prefix("mod-")?.replace('-', "_"), p)))
        .collect();
    let mut esquemas: BTreeSet<String> = ESQUEMAS.iter().map(|e| (*e).to_owned()).collect();
    esquemas.extend(modulos.iter().map(|(e, _)| e.clone()));
    let revision = Revision::nueva(&esquemas)?;

    for (esquema, paquete) in &modulos {
        let carpeta = Path::new(&paquete.manifest_path)
            .parent()
            .context("manifiesto sin carpeta")?;
        let recorrido = WalkDir::new(carpeta)
            .sort_by_file_name()
            .into_iter()
            .filter_entry(|e| e.file_name() != "tests" && e.file_name() != "target");
        for entrada in recorrido {
            let entrada = entrada.context("no se pudo recorrer el módulo")?;
            let ruta = entrada.path();
            let donde = format!(
                "{}/{}",
                paquete.name,
                ruta.strip_prefix(carpeta).unwrap_or(ruta).display()
            );
            match ruta.extension().and_then(|e| e.to_str()) {
                Some("rs") => {
                    for (linea, literal) in literales_rust(&leer(ruta)?)? {
                        revision.sql(&literal, linea, Some(esquema), &donde, fallos)?;
                    }
                }
                Some("sql") => revision.sql(&leer(ruta)?, 1, Some(esquema), &donde, fallos)?,
                _ => {}
            }
        }
    }

    let migraciones = raiz.join("crates/bd/migraciones");
    if !migraciones.is_dir() {
        return Ok(());
    }
    let nombre_de_modulo = Regex::new(r"^\d+_([a-z0-9_]+?)__")?;
    for entrada in WalkDir::new(&migraciones).sort_by_file_name() {
        let entrada = entrada.context("no se pudo recorrer las migraciones")?;
        if entrada.path().extension().is_none_or(|e| e != "sql") {
            continue;
        }
        let nombre = entrada.file_name().to_string_lossy().into_owned();
        let dueno = nombre_de_modulo
            .captures(&nombre)
            .and_then(|c| c.get(1))
            .map(|m| m.as_str());
        let sql = leer(entrada.path())?;
        // Una migración sin dueño es de `bd`: puede nombrar `public` y la base común en
        // `plataforma`, pero ningún otro esquema.
        let dueno_modulo = dueno.filter(|d| esquemas.contains(*d));
        let mut hallados = Vec::new();
        revision.sql(
            &sql,
            1,
            dueno_modulo,
            &format!("crates/bd/migraciones/{nombre}"),
            &mut hallados,
        )?;
        if dueno_modulo.is_none() {
            hallados.retain(|f| {
                !f.contains("esquema ajeno `public`") && !f.contains("esquema ajeno `plataforma`")
            });
        }
        fallos.extend(hallados);
    }
    Ok(())
}

pub fn verificar(raiz: &Path) -> anyhow::Result<String> {
    let paquetes = metadatos(raiz)?.packages;
    let mut fallos = Vec::new();
    revisar_dependencias(&paquetes, &mut fallos);
    revisar_sql(raiz, &paquetes, &mut fallos)?;
    if !fallos.is_empty() {
        bail!(
            "{} límite(s) roto(s):\n- {}",
            fallos.len(),
            fallos.join("\n- ")
        );
    }
    Ok(format!("Límites correctos en {} crates", paquetes.len()))
}
