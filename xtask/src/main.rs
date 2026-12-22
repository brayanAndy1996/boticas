//! Tareas del repositorio: `cargo xtask <orden>`.

mod contratos_generados;
mod limites;
mod modulos;

use std::io::Write;
use std::path::PathBuf;
use std::process::ExitCode;

use clap::{Parser, Subcommand};

#[derive(Parser)]
#[command(name = "xtask", about = "Generadores y verificadores del repositorio")]
struct Argumentos {
    /// Raíz del repositorio sobre la que se trabaja.
    #[arg(long, global = true, default_value = concat!(env!("CARGO_MANIFEST_DIR"), "/.."))]
    raiz: PathBuf,
    #[command(subcommand)]
    orden: Orden,
}

#[derive(Subcommand)]
enum Orden {
    /// Genera openapi.json y, con orval, el cliente TypeScript y sus simuladores.
    GenerarContratos {
        /// Escribe solo openapi.json (no necesita Node).
        #[arg(long)]
        solo_openapi: bool,
    },
    /// Crea el crate mod-<nombre> con su esquema y su migración inicial.
    NuevoModulo { nombre: String },
    /// Crea una migración vacía para un módulo existente.
    NuevaMigracion { modulo: String, descripcion: String },
    /// Revisa dependencias entre crates y que cada módulo use solo su esquema.
    VerificarLimites,
}

fn ejecutar(argumentos: &Argumentos) -> anyhow::Result<String> {
    let raiz = &argumentos.raiz;
    match &argumentos.orden {
        Orden::GenerarContratos { solo_openapi } => {
            contratos_generados::generar(raiz, *solo_openapi)
        }
        Orden::NuevoModulo { nombre } => modulos::nuevo(raiz, nombre),
        Orden::NuevaMigracion {
            modulo,
            descripcion,
        } => modulos::nueva_migracion(raiz, modulo, descripcion),
        Orden::VerificarLimites => limites::verificar(raiz),
    }
}

fn main() -> ExitCode {
    let (resultado, salida) = match ejecutar(&Argumentos::parse()) {
        Ok(mensaje) => (writeln!(std::io::stdout(), "{mensaje}"), ExitCode::SUCCESS),
        Err(error) => (
            writeln!(std::io::stderr(), "Error: {error:#}"),
            ExitCode::FAILURE,
        ),
    };
    if resultado.is_err() {
        return ExitCode::FAILURE;
    }
    salida
}
