//! Acceso a PostgreSQL con aislamiento por empresa (ADR 0002 y 0007).
//! La conexión es privada: fuera de este crate solo se llega con [`Bd::con_empresa`].

use std::time::Duration;

use sqlx::migrate::Migrator;
use sqlx::postgres::{PgPool, PgPoolOptions};
use uuid::Uuid;

pub mod catalogo;
mod error;
mod transaccion;

pub use error::ErrorBd;
pub use transaccion::{Transaccion, Valor};

const ESPERA: Duration = Duration::from_secs(3);

pub struct Bd {
    pool: PgPool,
}

impl Bd {
    /// Prepara las conexiones; se abren al usarlas. Falla solo si la dirección es inválida:
    /// una base caída se detecta con [`Bd::verificar`].
    pub async fn conectar(url: &str) -> Result<Self, ErrorBd> {
        let pool = PgPoolOptions::new()
            .acquire_timeout(ESPERA)
            .connect_lazy(url)
            .map_err(ErrorBd::de_sqlx)?;
        Ok(Self { pool })
    }

    /// Comprueba que la base responde.
    pub async fn verificar(&self) -> Result<(), ErrorBd> {
        tokio::time::timeout(ESPERA, sqlx::query("SELECT 1").execute(&self.pool))
            .await
            .map_err(ErrorBd::otro)?
            .map_err(ErrorBd::de_sqlx)?;
        Ok(())
    }

    /// Aplica `migraciones/`. Requiere haber conectado con el rol `migrador`.
    pub async fn migrar(&self) -> Result<(), ErrorBd> {
        self.aplicar(sqlx::migrate!("./migraciones")).await
    }

    /// Aplica `migraciones-demo/`, después de [`Bd::migrar`]. Solo para las pruebas.
    pub async fn migrar_demo(&self) -> Result<(), ErrorBd> {
        let mut migraciones = sqlx::migrate!("./migraciones-demo");
        // Registro aparte: cada carpeta ignora las versiones de la otra.
        migraciones.dangerous_set_table_name("_sqlx_migrations_demo");
        self.aplicar(migraciones).await
    }

    async fn aplicar(&self, migraciones: Migrator) -> Result<(), ErrorBd> {
        migraciones.run(&self.pool).await.map_err(ErrorBd::otro)
    }

    /// Ejecuta `operacion` en una transacción con la empresa fijada solo dentro de ella.
    /// Confirma únicamente si devuelve `Ok`; con error o pánico, revierte.
    pub async fn con_empresa<T, E>(
        &self,
        empresa: Uuid,
        operacion: impl AsyncFnOnce(&mut Transaccion) -> Result<T, E>,
    ) -> Result<T, E>
    where
        E: From<ErrorBd>,
    {
        // Si hay pánico, soltar la transacción la revierte.
        let mut transaccion = Transaccion {
            tx: self.pool.begin().await.map_err(ErrorBd::de_sqlx)?,
        };
        transaccion
            .ejecutar(
                "SELECT set_config('app.empresa_id', $1, true)",
                &[Valor::Texto(&empresa.to_string())],
            )
            .await?;

        match operacion(&mut transaccion).await {
            Ok(valor) => {
                // Si una sentencia falló y la operación ignoró el error, COMMIT revertiría
                // sin avisar; esta consulta lo convierte en error.
                transaccion.ejecutar("SELECT 1", &[]).await?;
                transaccion.tx.commit().await.map_err(ErrorBd::de_sqlx)?;
                Ok(valor)
            }
            Err(error) => {
                // Se devuelve el error de la operación; si revertir falla, la conexión se
                // descarta y PostgreSQL revierte solo.
                let _ = transaccion.tx.rollback().await;
                Err(error)
            }
        }
    }
}
