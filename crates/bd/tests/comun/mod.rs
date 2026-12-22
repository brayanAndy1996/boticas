//! Una base propia por prueba. `DATABASE_URL` es la dirección de administración; los roles
//! `migrador` y `app` ya existen (infra/postgres/roles.sql).

#![allow(dead_code)]

use bd::Bd;
use sqlx::{AssertSqlSafe, Connection, PgConnection};
use uuid::Uuid;

pub struct Base {
    nombre: String,
    admin: String,
}

/// Cambia usuario, clave y base de una dirección de PostgreSQL.
fn direccion(admin: &str, usuario: &str, base: &str) -> String {
    let (esquema, resto) = admin.split_once("://").expect("DATABASE_URL con esquema");
    let (resto, parametros) = match resto.split_once('?') {
        Some((r, p)) => (r, format!("?{p}")),
        None => (resto, String::new()),
    };
    let sin_usuario = resto.rsplit_once('@').map_or(resto, |(_, r)| r);
    let servidor = sin_usuario.split('/').next().expect("servidor");
    format!("{esquema}://{usuario}:{usuario}@{servidor}/{base}{parametros}")
}

impl Base {
    /// Base vacía, propiedad de `migrador`.
    pub async fn vacia() -> Self {
        let admin = std::env::var("DATABASE_URL")
            .expect("define DATABASE_URL con un usuario que pueda crear bases");
        let nombre = format!("t10_{}", Uuid::new_v4().simple());
        let mut conexion = PgConnection::connect(&admin).await.expect("administración");
        sqlx::raw_sql(AssertSqlSafe(format!(
            "CREATE DATABASE {nombre} OWNER migrador"
        )))
        .execute(&mut conexion)
        .await
        .expect("crear la base de prueba");
        Self { nombre, admin }
    }

    /// Base con `migraciones/` y `migraciones-demo/` aplicadas por `migrador`.
    pub async fn con_demo() -> Self {
        let base = Self::vacia().await;
        let migrador = base.migrador().await;
        migrador.migrar().await.expect("migraciones");
        migrador
            .migrar_demo()
            .await
            .expect("migraciones de demostración");
        base
    }

    pub fn url(&self, usuario: &str) -> String {
        direccion(&self.admin, usuario, &self.nombre)
    }

    pub async fn migrador(&self) -> Bd {
        Bd::conectar(&self.url("migrador")).await.expect("migrador")
    }

    pub async fn app(&self) -> Bd {
        Bd::conectar(&self.url("app")).await.expect("app")
    }

    /// Una sola conexión del rol `app`, sin pasar por `con_empresa`.
    pub async fn conexion_app(&self) -> PgConnection {
        PgConnection::connect(&self.url("app")).await.expect("app")
    }

    pub async fn como_migrador(&self, sql: &'static str) {
        let mut conexion = PgConnection::connect(&self.url("migrador"))
            .await
            .expect("migrador");
        sqlx::raw_sql(sql)
            .execute(&mut conexion)
            .await
            .expect("preparar la base");
    }
}

impl Drop for Base {
    fn drop(&mut self) {
        let admin = self.admin.clone();
        let sql = format!("DROP DATABASE IF EXISTS {} WITH (FORCE)", self.nombre);
        // En un hilo aparte, porque soltar ocurre dentro del motor asíncrono de la prueba.
        let borrado = std::thread::spawn(move || {
            tokio::runtime::Builder::new_current_thread()
                .enable_all()
                .build()
                .expect("motor")
                .block_on(async {
                    let mut conexion = PgConnection::connect(&admin).await?;
                    sqlx::raw_sql(AssertSqlSafe(sql))
                        .execute(&mut conexion)
                        .await
                })
                .map(|_| ())
        })
        .join();
        if !std::thread::panicking() {
            borrado.expect("hilo").expect("borrar la base de prueba");
        }
    }
}
