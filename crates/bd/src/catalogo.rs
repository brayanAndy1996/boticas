//! Revisión del catálogo de PostgreSQL (CA-9).

use sqlx::Row;

use crate::{Bd, ErrorBd};

/// Algo que una tabla no cumple.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Fallo {
    pub esquema: String,
    pub tabla: String,
    pub motivo: Motivo,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Motivo {
    /// Tiene `empresa_id` y no tiene la seguridad por filas activada.
    SinSeguridadPorFilas,
    /// Tiene `empresa_id` y la seguridad no está forzada.
    SinForzar,
    /// Tiene `empresa_id` y ninguna política.
    SinPolitica,
    /// Su comentario no dice `clase:hecho` ni `clase:maestro`.
    SinClase,
    /// Es un hecho y el rol `app` tiene `UPDATE`, `DELETE` o `TRUNCATE`.
    HechoModificable(String),
    /// Columna `real`, `double precision` o `numeric` sin escala.
    ColumnaInexacta(String),
}

// Excepciones escritas: las dos tablas donde SQLx anota las migraciones aplicadas.
// Los dominios y los arreglos se resuelven hasta su tipo base.
const REVISION: &str = r"
WITH RECURSIVE tablas AS (
  SELECT c.oid, n.nspname::text AS esquema, c.relname::text AS tabla,
         c.relrowsecurity AS activada, c.relforcerowsecurity AS forzada,
         substring(obj_description(c.oid, 'pg_class')
                   FROM '(?:^|\s)clase:(hecho|maestro)(?:\s|$)') AS clase,
         EXISTS (SELECT FROM pg_attribute a WHERE a.attrelid = c.oid
                 AND a.attname = 'empresa_id' AND NOT a.attisdropped) AS de_empresa
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE c.relkind IN ('r', 'p', 'f', 'm')
    AND n.nspname <> 'information_schema' AND n.nspname !~ '^pg_'
    AND NOT (n.nspname = 'public'
             AND c.relname IN ('_sqlx_migrations', '_sqlx_migrations_demo'))
), tipos(oid, columna, tipo, modificador) AS (
  SELECT t.oid, a.attname::text, a.atttypid, a.atttypmod
  FROM tablas t JOIN pg_attribute a ON a.attrelid = t.oid
  WHERE a.attnum > 0 AND NOT a.attisdropped
  UNION ALL
  SELECT r.oid, r.columna,
         CASE WHEN p.typtype = 'd' THEN p.typbasetype ELSE p.typelem END,
         CASE WHEN p.typtype = 'd' AND r.modificador = -1 THEN p.typtypmod ELSE r.modificador END
  FROM tipos r JOIN pg_type p ON p.oid = r.tipo
  WHERE p.typtype = 'd' OR p.typcategory = 'A'
), fallos(oid, motivo, detalle) AS (
  SELECT oid, 'sin_seguridad', '' FROM tablas WHERE de_empresa AND NOT activada
  UNION ALL
  SELECT oid, 'sin_forzar', '' FROM tablas WHERE de_empresa AND NOT forzada
  UNION ALL
  SELECT oid, 'sin_politica', '' FROM tablas t
  WHERE de_empresa AND NOT EXISTS (SELECT FROM pg_policy p WHERE p.polrelid = t.oid)
  UNION ALL
  SELECT oid, 'sin_clase', '' FROM tablas WHERE clase IS NULL
  UNION ALL
  SELECT oid, 'hecho_modificable', v.privilegio
  FROM tablas CROSS JOIN (VALUES ('UPDATE'), ('DELETE'), ('TRUNCATE')) AS v(privilegio)
  WHERE clase = 'hecho'
    AND CASE WHEN v.privilegio = 'UPDATE'
             THEN has_any_column_privilege('app', oid, v.privilegio)
             ELSE has_table_privilege('app', oid, v.privilegio) END
  UNION ALL
  SELECT oid, 'columna_inexacta', columna FROM tipos
  WHERE tipo IN ('float4'::regtype, 'float8'::regtype)
     OR (tipo = 'numeric'::regtype AND modificador = -1)
)
SELECT t.esquema, t.tabla, f.motivo, f.detalle
FROM fallos f JOIN tablas t ON t.oid = f.oid
ORDER BY 1, 2, 3, 4";

/// Recorre todas las tablas de la base y devuelve lo que incumplen. Vacío: todo en regla.
pub async fn revisar(bd: &Bd) -> Result<Vec<Fallo>, ErrorBd> {
    let filas = sqlx::query(REVISION)
        .fetch_all(&bd.pool)
        .await
        .map_err(ErrorBd::de_sqlx)?;

    filas
        .iter()
        .map(|fila| {
            let texto = |i: usize| fila.try_get::<String, _>(i).map_err(ErrorBd::de_sqlx);
            let detalle = texto(3)?;
            let motivo = match texto(2)?.as_str() {
                "sin_seguridad" => Motivo::SinSeguridadPorFilas,
                "sin_forzar" => Motivo::SinForzar,
                "sin_politica" => Motivo::SinPolitica,
                "sin_clase" => Motivo::SinClase,
                "hecho_modificable" => Motivo::HechoModificable(detalle),
                "columna_inexacta" => Motivo::ColumnaInexacta(detalle),
                otro => return Err(ErrorBd::otro(format!("motivo desconocido: {otro}"))),
            };
            Ok(Fallo {
                esquema: texto(0)?,
                tabla: texto(1)?,
                motivo,
            })
        })
        .collect()
}
