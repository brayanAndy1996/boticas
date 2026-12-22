use std::fmt;

macro_rules! reservado {
    ($(#[$doc:meta])* $tipo:ident) => {
        $(#[$doc])*
        #[derive(Clone)]
        pub struct $tipo(String);

        impl $tipo {
            /// Envuelve el texto.
            pub fn nuevo(valor: impl Into<String>) -> Self {
                Self(valor.into())
            }

            /// Entrega el texto real; no se debe registrar ni incluir en errores.
            pub fn exponer(&self) -> &str {
                &self.0
            }
        }

        /// Siempre imprime `***`.
        impl fmt::Debug for $tipo {
            fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
                f.write_str("***")
            }
        }

        /// Siempre imprime `***`.
        impl fmt::Display for $tipo {
            fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
                f.write_str("***")
            }
        }
    };
}

reservado!(
    /// Clave, PIN o token: no se imprime ni se serializa.
    Secreto
);
reservado!(
    /// Dato de una persona (nombre, documento): no se imprime ni se serializa.
    DatoPersonal
);
