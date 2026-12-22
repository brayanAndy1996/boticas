/// Error de la base, sin tipos de SQLx.
#[derive(Debug, thiserror::Error)]
#[error("error de base de datos: {mensaje}")]
pub struct ErrorBd {
    codigo: Option<String>,
    mensaje: String,
}

impl ErrorBd {
    /// Código SQLSTATE, si el error lo devolvió PostgreSQL (42501: permiso o política).
    pub fn codigo(&self) -> Option<&str> {
        self.codigo.as_deref()
    }

    pub(crate) fn de_sqlx(error: sqlx::Error) -> Self {
        Self {
            codigo: error
                .as_database_error()
                .and_then(|e| e.code())
                .map(|c| c.into_owned()),
            mensaje: error.to_string(),
        }
    }

    pub(crate) fn otro(mensaje: impl ToString) -> Self {
        Self {
            codigo: None,
            mensaje: mensaje.to_string(),
        }
    }
}
