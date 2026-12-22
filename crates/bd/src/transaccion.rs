use sqlx::Row;
use sqlx::postgres::{PgArguments, PgRow, Postgres};
use sqlx::query::Query;
use uuid::Uuid;

use crate::ErrorBd;

/// Parámetro de una consulta (`$1`, `$2`, ...).
#[derive(Debug, Clone, Copy)]
pub enum Valor<'a> {
    Uuid(Uuid),
    Entero(i64),
    Texto(&'a str),
}

/// Transacción con la empresa fijada. Solo la crea [`crate::Bd::con_empresa`].
///
/// Los módulos futuros ejecutan sus consultas con estos métodos, sin ver SQLx: el SQL es un
/// texto fijo (`&'static str`, nunca armado con datos) y los datos van como [`Valor`]. Cuando
/// un módulo necesite otro tipo de parámetro o leer filas, se amplía aquí (una variante de
/// `Valor` o un tipo de fila propio de `bd`), no se entrega la conexión.
pub struct Transaccion {
    pub(crate) tx: sqlx::Transaction<'static, Postgres>,
}

impl Transaccion {
    /// Ejecuta una sentencia y devuelve las filas afectadas.
    pub async fn ejecutar(
        &mut self,
        sql: &'static str,
        valores: &[Valor<'_>],
    ) -> Result<u64, ErrorBd> {
        let resultado = consulta(sql, valores)
            .execute(&mut *self.tx)
            .await
            .map_err(ErrorBd::de_sqlx)?;
        Ok(resultado.rows_affected())
    }

    /// Ejecuta una consulta que devuelve una fila con un entero, como `SELECT count(*) ...`.
    pub async fn entero(
        &mut self,
        sql: &'static str,
        valores: &[Valor<'_>],
    ) -> Result<i64, ErrorBd> {
        let fila: PgRow = consulta(sql, valores)
            .fetch_one(&mut *self.tx)
            .await
            .map_err(ErrorBd::de_sqlx)?;
        fila.try_get(0).map_err(ErrorBd::de_sqlx)
    }
}

fn consulta(sql: &'static str, valores: &[Valor<'_>]) -> Query<'static, Postgres, PgArguments> {
    let mut consulta = sqlx::query(sql);
    for valor in valores {
        consulta = match *valor {
            Valor::Uuid(v) => consulta.bind(v),
            Valor::Entero(v) => consulta.bind(v),
            Valor::Texto(v) => consulta.bind(v.to_owned()),
        };
    }
    consulta
}
