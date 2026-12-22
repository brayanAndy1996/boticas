//! CA-9: la revisión del catálogo delata, una por una, cada tabla mal hecha.

mod comun;

use bd::catalogo::{Fallo, Motivo, revisar};
use comun::Base;

async fn fallos_tras(sql: &'static str) -> Vec<Fallo> {
    let base = Base::con_demo().await;
    base.como_migrador(sql).await;
    revisar(&base.app().await).await.expect("revisar")
}

fn fallo(tabla: &str, motivo: Motivo) -> Fallo {
    Fallo {
        esquema: "demo".to_owned(),
        tabla: tabla.to_owned(),
        motivo,
    }
}

#[tokio::test]
async fn las_migraciones_del_repositorio_no_tienen_fallos() {
    let base = Base::con_demo().await;
    let fallos = revisar(&base.app().await).await.expect("revisar");
    assert_eq!(fallos, Vec::new());
}

#[tokio::test]
async fn delata_la_tabla_sin_seguridad_por_filas() {
    let fallos = fallos_tras(
        "CREATE TABLE demo.abierta (empresa_id uuid NOT NULL);
         COMMENT ON TABLE demo.abierta IS 'clase:maestro';",
    )
    .await;
    assert!(
        fallos.contains(&fallo("abierta", Motivo::SinSeguridadPorFilas)),
        "{fallos:?}"
    );
    assert!(fallos.iter().all(|f| f.tabla == "abierta"), "{fallos:?}");
}

#[tokio::test]
async fn delata_la_tabla_sin_clase() {
    let fallos = fallos_tras("CREATE TABLE demo.anonima (id uuid);").await;
    assert_eq!(fallos, vec![fallo("anonima", Motivo::SinClase)]);
}

#[tokio::test]
async fn delata_el_hecho_que_app_puede_actualizar() {
    let fallos = fallos_tras("GRANT UPDATE ON demo.hecho TO app;").await;
    assert_eq!(
        fallos,
        vec![fallo(
            "hecho",
            Motivo::HechoModificable("UPDATE".to_owned())
        )]
    );
}

#[tokio::test]
async fn delata_la_columna_double_precision() {
    let fallos = fallos_tras("ALTER TABLE demo.maestro ADD COLUMN precio double precision;").await;
    assert_eq!(
        fallos,
        vec![fallo(
            "maestro",
            Motivo::ColumnaInexacta("precio".to_owned())
        )]
    );
}
