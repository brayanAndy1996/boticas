use utoipa::OpenApi;

use crate::salud::Salud;

/// Documento OpenAPI de todo el servidor.
#[derive(OpenApi)]
#[openapi(
    info(
        title = "Boticas",
        version = "0.0.0",
        description = "Generado, no editar. Se regenera con: cargo xtask generar-contratos"
    ),
    paths(salud)
)]
pub struct Contrato;

/// Estado del servidor y de su base de datos.
#[utoipa::path(
    get,
    path = "/api/salud",
    operation_id = "obtenerSalud",
    responses(
        (status = 200, description = "El servidor y la base responden", body = Salud),
        (status = 503, description = "La base no responde", body = Salud)
    )
)]
#[allow(dead_code)]
fn salud() {}

/// El contrato como JSON con sangría y salto de línea final.
pub fn openapi_json() -> Result<String, serde_json::Error> {
    let mut texto = Contrato::openapi().to_pretty_json()?;
    texto.push('\n');
    Ok(texto)
}
