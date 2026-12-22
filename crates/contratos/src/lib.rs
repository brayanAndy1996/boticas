//! Tipos de la API y contrato OpenAPI (ADR 0009). De aquí se genera el cliente TypeScript
//! con `cargo xtask generar-contratos`.

mod api;
mod salud;

pub use api::{Contrato, openapi_json};
pub use salud::{EstadoBase, EstadoServidor, RUTA_SALUD, Salud};
