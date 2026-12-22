//! Relojes: el del sistema y uno fijo para simulaciones.

use jiff::Timestamp;
use puertos::Reloj;

/// Reloj del sistema operativo.
#[derive(Debug, Clone, Copy, Default)]
pub struct RelojSistema;

impl Reloj for RelojSistema {
    // Único punto del código que lee la hora del sistema.
    #[allow(clippy::disallowed_methods)]
    fn ahora(&self) -> Timestamp {
        Timestamp::now()
    }
}

/// Reloj detenido en un instante dado.
#[derive(Debug, Clone, Copy)]
pub struct RelojFijo(Timestamp);

impl RelojFijo {
    /// Crea un reloj que siempre devuelve `instante`.
    pub const fn nuevo(instante: Timestamp) -> Self {
        Self(instante)
    }
}

impl Reloj for RelojFijo {
    fn ahora(&self) -> Timestamp {
        self.0
    }
}
