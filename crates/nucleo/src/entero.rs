use std::ops::{Add, Sub};

use serde::{Deserialize, Serialize};

/// Error: el resultado de una suma o resta no cabe en un entero de 64 bits.
#[derive(Debug, Clone, Copy, PartialEq, Eq, thiserror::Error)]
#[error("desborde en una operación con enteros")]
pub struct Desborde;

macro_rules! entero {
    ($(#[$doc:meta])* $tipo:ident) => {
        $(#[$doc])*
        #[derive(
            Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize,
        )]
        #[serde(transparent)]
        pub struct $tipo(i64);

        impl $tipo {
            /// Crea el valor a partir del entero.
            pub const fn nuevo(valor: i64) -> Self {
                Self(valor)
            }

            /// Devuelve el entero.
            pub const fn valor(self) -> i64 {
                self.0
            }

            /// Suma; devuelve `Desborde` si el resultado no cabe.
            pub fn sumar(self, otro: Self) -> Result<Self, Desborde> {
                self.0.checked_add(otro.0).map(Self).ok_or(Desborde)
            }

            /// Resta; devuelve `Desborde` si el resultado no cabe.
            pub fn restar(self, otro: Self) -> Result<Self, Desborde> {
                self.0.checked_sub(otro.0).map(Self).ok_or(Desborde)
            }
        }

        /// `a + b` equivale a `a.sumar(b)`.
        impl Add for $tipo {
            type Output = Result<Self, Desborde>;

            fn add(self, otro: Self) -> Self::Output {
                self.sumar(otro)
            }
        }

        /// `a - b` equivale a `a.restar(b)`.
        impl Sub for $tipo {
            type Output = Result<Self, Desborde>;

            fn sub(self, otro: Self) -> Self::Output {
                self.restar(otro)
            }
        }
    };
}

entero!(
    /// Dinero en céntimos enteros (1250 es S/ 12.50).
    Centimos
);
entero!(
    /// Cantidad en la unidad mínima de un producto.
    Unidades
);
