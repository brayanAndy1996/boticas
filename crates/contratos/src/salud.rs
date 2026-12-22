use jiff::Timestamp;
use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

/// Ruta de la comprobación de salud.
pub const RUTA_SALUD: &str = "/api/salud";

/// Respuesta de `GET /api/salud`, con el mismo cuerpo en 200 y en 503.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
pub struct Salud {
    /// Estado general del servidor.
    pub estado: EstadoServidor,
    /// Versión del servidor.
    pub version: String,
    /// Hora del servidor en UTC.
    #[schema(value_type = String, format = DateTime)]
    pub hora: Timestamp,
    /// Estado de la conexión con la base de datos.
    pub base: EstadoBase,
}

/// `ok` acompaña al 200; `degradado`, al 503.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum EstadoServidor {
    Ok,
    Degradado,
}

/// Estado de la base de datos.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum EstadoBase {
    Ok,
    SinConexion,
}
