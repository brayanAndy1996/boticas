//! Enrutador HTTP del servidor. Vive en la biblioteca para que las pruebas lo armen con su
//! propia base y su propio reloj.

use std::sync::Arc;

use axum::extract::State;
use axum::http::StatusCode;
use axum::routing::get;
use axum::{Json, Router};
use bd::Bd;
use contratos::{EstadoBase, EstadoServidor, RUTA_SALUD, Salud};
use puertos::Reloj;

struct Dependencias {
    bd: Bd,
    reloj: Box<dyn Reloj>,
}

/// Arma todas las rutas con sus dependencias.
pub fn enrutador(bd: Bd, reloj: impl Reloj + 'static) -> Router {
    let dependencias = Arc::new(Dependencias {
        bd,
        reloj: Box::new(reloj),
    });
    Router::new()
        .route(RUTA_SALUD, get(salud))
        .with_state(dependencias)
}

/// `GET /api/salud`: 200 si la base responde y 503 si no.
async fn salud(State(dependencias): State<Arc<Dependencias>>) -> (StatusCode, Json<Salud>) {
    let (codigo, estado, base) = match dependencias.bd.verificar().await {
        Ok(()) => (StatusCode::OK, EstadoServidor::Ok, EstadoBase::Ok),
        Err(error) => {
            tracing::warn!(%error, "la base no responde");
            (
                StatusCode::SERVICE_UNAVAILABLE,
                EstadoServidor::Degradado,
                EstadoBase::SinConexion,
            )
        }
    };
    let cuerpo = Salud {
        estado,
        version: env!("CARGO_PKG_VERSION").to_owned(),
        hora: dependencias.reloj.ahora(),
        base,
    };
    (codigo, Json(cuerpo))
}
