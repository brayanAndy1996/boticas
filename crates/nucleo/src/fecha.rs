use std::fmt;

use chrono::{DateTime, NaiveDate, Utc};
use chrono_tz::America::Lima;

/// Día de calendario en Lima, usado en fechas de negocio y plazos.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct FechaLima(NaiveDate);

impl FechaLima {
    /// Día de Lima que corresponde a un instante UTC, sin importar la zona del equipo.
    pub fn desde_utc(instante: DateTime<Utc>) -> Self {
        Self(instante.with_timezone(&Lima).date_naive())
    }

    /// Devuelve el día de calendario.
    pub fn dia(self) -> NaiveDate {
        self.0
    }
}

/// Se muestra como `AAAA-MM-DD`.
impl fmt::Display for FechaLima {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        fmt::Display::fmt(&self.0, f)
    }
}
