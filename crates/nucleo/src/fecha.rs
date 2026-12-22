use std::fmt;

use std::sync::LazyLock;

use jiff::Timestamp;
use jiff::civil::Date;
use jiff::tz::{Offset, TimeZone, TimeZoneDatabase};

/// Zona de Lima tomada de la base incluida en el binario, nunca de la del sistema. Si el
/// binario se compiló sin ella, vale la hora de Perú (UTC-5, sin horario de verano desde 1994).
static LIMA: LazyLock<TimeZone> = LazyLock::new(|| {
    const PERU: Offset = Offset::constant(-5);
    TimeZoneDatabase::bundled()
        .get("America/Lima")
        .unwrap_or_else(|_| TimeZone::fixed(PERU))
});

/// Día de calendario en Lima, usado en fechas de negocio y plazos.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct FechaLima(Date);

impl FechaLima {
    /// Día de Lima que corresponde a un instante UTC, sin importar la zona del equipo.
    pub fn desde_utc(instante: Timestamp) -> Self {
        Self(instante.to_zoned_datetime(LIMA.clone()).date())
    }

    /// Devuelve el día de calendario.
    pub fn dia(self) -> Date {
        self.0
    }
}

/// Se muestra como `AAAA-MM-DD`.
impl fmt::Display for FechaLima {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        fmt::Display::fmt(&self.0, f)
    }
}
