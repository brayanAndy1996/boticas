//! Relojes: el del sistema y uno fijo para simulaciones.

use chrono::{DateTime, Utc};
use puertos::Reloj;

/// Reloj del sistema operativo.
#[derive(Debug, Clone, Copy, Default)]
pub struct RelojSistema;

impl Reloj for RelojSistema {
    // Único punto del código que lee la hora del sistema.
    #[allow(clippy::disallowed_methods)]
    fn ahora(&self) -> DateTime<Utc> {
        Utc::now()
    }
}

/// Reloj detenido en un instante dado.
#[derive(Debug, Clone, Copy)]
pub struct RelojFijo(DateTime<Utc>);

impl RelojFijo {
    /// Crea un reloj que siempre devuelve `instante`.
    pub const fn nuevo(instante: DateTime<Utc>) -> Self {
        Self(instante)
    }
}

impl Reloj for RelojFijo {
    fn ahora(&self) -> DateTime<Utc> {
        self.0
    }
}
