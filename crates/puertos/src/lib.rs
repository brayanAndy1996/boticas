//! Interfaces que el núcleo y el servidor usan para hablar con el exterior.

use chrono::{DateTime, Utc};
use nucleo::FechaLima;

/// Reloj inyectable: la única forma de saber la hora.
pub trait Reloj: Send + Sync {
    /// Instante actual en UTC.
    fn ahora(&self) -> DateTime<Utc>;

    /// Día actual en Lima.
    fn hoy_lima(&self) -> FechaLima {
        FechaLima::desde_utc(self.ahora())
    }
}
