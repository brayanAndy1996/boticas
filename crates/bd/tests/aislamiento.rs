//! CA-9: aislamiento por empresa y hechos que solo se agregan, siempre con el rol `app`.

mod comun;

use bd::{Bd, ErrorBd, Transaccion, Valor};
use comun::Base;
use uuid::Uuid;

const CONTAR_MAESTRO: &str = "SELECT count(*) FROM demo.maestro";
const CONTAR_HECHO: &str = "SELECT count(*) FROM demo.hecho";
const NUEVO_MAESTRO: &str = "INSERT INTO demo.maestro (empresa_id, nombre) VALUES ($1, $2)";
const NUEVO_HECHO: &str = "INSERT INTO demo.hecho (empresa_id, detalle) VALUES ($1, $2)";
const SIN_PERMISO: &str = "42501";

async fn ejecutar(
    bd: &Bd,
    empresa: Uuid,
    sql: &'static str,
    valores: &[Valor<'_>],
) -> Result<u64, ErrorBd> {
    bd.con_empresa(empresa, async |t: &mut Transaccion| {
        t.ejecutar(sql, valores).await
    })
    .await
}

async fn contar(bd: &Bd, empresa: Uuid, sql: &'static str) -> i64 {
    bd.con_empresa(empresa, async |t: &mut Transaccion| {
        t.entero(sql, &[]).await
    })
    .await
    .expect("contar")
}

async fn sembrar(bd: &Bd, empresa: Uuid) {
    for sql in [NUEVO_MAESTRO, NUEVO_HECHO] {
        let filas = ejecutar(
            bd,
            empresa,
            sql,
            &[Valor::Uuid(empresa), Valor::Texto("uno")],
        )
        .await
        .expect("sembrar");
        assert_eq!(filas, 1);
    }
}

#[tokio::test]
async fn sin_empresa_fijada_se_ven_cero_filas_tambien_despues_de_haberla_fijado() {
    let base = Base::con_demo().await;
    let empresa = Uuid::new_v4();
    sembrar(&base.app().await, empresa).await;
    let mut conexion = base.conexion_app().await;
    let ambas = "SELECT (SELECT count(*) FROM demo.maestro) + (SELECT count(*) FROM demo.hecho)";

    let nunca_fijada: i64 = sqlx::query_scalar(ambas)
        .fetch_one(&mut conexion)
        .await
        .expect("sin empresa");
    assert_eq!(nunca_fijada, 0);

    // La misma conexión, tras una transacción que la fijó: el valor queda como texto vacío.
    sqlx::raw_sql("BEGIN")
        .execute(&mut conexion)
        .await
        .expect("begin");
    sqlx::query("SELECT set_config('app.empresa_id', $1, true)")
        .bind(empresa.to_string())
        .execute(&mut conexion)
        .await
        .expect("fijar");
    let dentro: i64 = sqlx::query_scalar(ambas)
        .fetch_one(&mut conexion)
        .await
        .expect("dentro");
    assert_eq!(dentro, 2, "la siembra debe verse con la empresa fijada");
    sqlx::raw_sql("COMMIT")
        .execute(&mut conexion)
        .await
        .expect("commit");

    let despues: i64 = sqlx::query_scalar(ambas)
        .fetch_one(&mut conexion)
        .await
        .expect("sin error tras la transacción");
    assert_eq!(despues, 0);
}

#[tokio::test]
async fn cada_empresa_solo_ve_y_cambia_sus_propias_filas() {
    let base = Base::con_demo().await;
    let app = base.app().await;
    let (a, b) = (Uuid::new_v4(), Uuid::new_v4());
    sembrar(&app, a).await;

    assert_eq!(contar(&app, b, CONTAR_MAESTRO).await, 0);
    assert_eq!(contar(&app, b, CONTAR_HECHO).await, 0);
    for sql in [
        "UPDATE demo.maestro SET nombre = 'ajeno'",
        "DELETE FROM demo.maestro",
    ] {
        assert_eq!(ejecutar(&app, b, sql, &[]).await.expect(sql), 0, "{sql}");
    }
    assert_eq!(
        contar(
            &app,
            a,
            "SELECT count(*) FROM demo.maestro WHERE nombre = 'uno'"
        )
        .await,
        1
    );
    assert_eq!(contar(&app, a, CONTAR_HECHO).await, 1);
}

#[tokio::test]
async fn insertar_una_fila_de_otra_empresa_falla_y_no_deja_nada() {
    let base = Base::con_demo().await;
    let app = base.app().await;
    let (a, b) = (Uuid::new_v4(), Uuid::new_v4());

    for sql in [NUEVO_MAESTRO, NUEVO_HECHO] {
        let error = ejecutar(&app, a, sql, &[Valor::Uuid(b), Valor::Texto("ajena")])
            .await
            .expect_err(sql);
        assert_eq!(error.codigo(), Some(SIN_PERMISO), "{error}");
    }
    assert_eq!(contar(&app, b, CONTAR_MAESTRO).await, 0);
    assert_eq!(contar(&app, b, CONTAR_HECHO).await, 0);
}

#[tokio::test]
async fn cambiar_una_fila_propia_para_pasarla_a_otra_empresa_falla() {
    let base = Base::con_demo().await;
    let app = base.app().await;
    let (a, b) = (Uuid::new_v4(), Uuid::new_v4());
    sembrar(&app, a).await;

    let error = ejecutar(
        &app,
        a,
        "UPDATE demo.maestro SET empresa_id = $1",
        &[Valor::Uuid(b)],
    )
    .await
    .expect_err("mover de empresa");
    assert_eq!(error.codigo(), Some(SIN_PERMISO), "{error}");
}

#[tokio::test]
async fn update_delete_y_truncate_sobre_el_hecho_dan_permiso_denegado() {
    let base = Base::con_demo().await;
    let app = base.app().await;
    let empresa = Uuid::new_v4();
    sembrar(&app, empresa).await;

    for sql in [
        "UPDATE demo.hecho SET detalle = 'otro'",
        "DELETE FROM demo.hecho",
        "TRUNCATE demo.hecho",
    ] {
        let error = ejecutar(&app, empresa, sql, &[]).await.expect_err(sql);
        assert_eq!(error.codigo(), Some(SIN_PERMISO), "{sql}: {error}");
    }
    assert_eq!(contar(&app, empresa, CONTAR_HECHO).await, 1);
}

#[tokio::test]
async fn si_la_operacion_devuelve_error_no_queda_nada_escrito() {
    let base = Base::con_demo().await;
    let app = base.app().await;
    let empresa = Uuid::new_v4();

    let resultado: Result<(), ErrorBd> = app
        .con_empresa(empresa, async |t: &mut Transaccion| {
            t.ejecutar(NUEVO_HECHO, &[Valor::Uuid(empresa), Valor::Texto("x")])
                .await?;
            t.ejecutar("SELECT 1/0", &[]).await?;
            Ok(())
        })
        .await;
    assert!(resultado.is_err());
    assert_eq!(contar(&app, empresa, CONTAR_HECHO).await, 0);
}

#[tokio::test]
async fn ignorar_un_error_de_sentencia_no_hace_pasar_la_transaccion_por_buena() {
    let base = Base::con_demo().await;
    let app = base.app().await;
    let empresa = Uuid::new_v4();

    let resultado: Result<(), ErrorBd> = app
        .con_empresa(empresa, async |t: &mut Transaccion| {
            t.ejecutar(NUEVO_HECHO, &[Valor::Uuid(empresa), Valor::Texto("x")])
                .await?;
            let _ = t.ejecutar("DELETE FROM demo.hecho", &[]).await;
            Ok(())
        })
        .await;
    assert!(resultado.is_err());
    assert_eq!(contar(&app, empresa, CONTAR_HECHO).await, 0);
}

#[tokio::test]
async fn verificar_responde_con_la_base_viva_y_falla_si_no_hay_servidor() {
    let base = Base::vacia().await;
    base.app().await.verificar().await.expect("base viva");

    let caida = Bd::conectar("postgres://app:app@127.0.0.1:1/nada")
        .await
        .expect("conectar solo valida la dirección");
    assert!(caida.verificar().await.is_err());
    assert!(Bd::conectar("esto no es una dirección").await.is_err());
}
