//! Tipos base del negocio: dinero, cantidades, día de Lima y datos que no deben imprimirse.
//!
//! Dinero y cantidades se suman entre sí, cada uno con su tipo:
//!
//! ```
//! use nucleo::Centimos;
//! let total = Centimos::nuevo(1250) + Centimos::nuevo(50);
//! assert_eq!(total, Ok(Centimos::nuevo(1300)));
//! ```
//!
//! Mezclarlos no compila:
//!
//! ```compile_fail,E0308
//! use nucleo::{Centimos, Unidades};
//! let mezcla = Centimos::nuevo(1) + Unidades::nuevo(1);
//! ```

mod entero;
mod fecha;
mod reservado;

pub use entero::{Centimos, Desborde, Unidades};
pub use fecha::FechaLima;
pub use reservado::{DatoPersonal, Secreto};
