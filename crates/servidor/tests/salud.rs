//! CA-6 a través del enrutador público: hora del reloj inyectado, 200 y 503, y rutas del OpenAPI.

use adaptadores::reloj::RelojFijo;
use axum::Router;
use axum::body::Body;
use axum::http::{Request, StatusCode};
use bd::Bd;
use contratos::{EstadoBase, EstadoServidor, Salud};
use http_body_util::BodyExt;
use jiff::Timestamp;
use tower::ServiceExt;

const HORA: &str = "2026-12-22T15:30:45.123Z";

async fn enrutador_con(url: &str) -> Router {
    let bd = Bd::conectar(url).await.expect("dirección válida");
    let hora: Timestamp = HORA.parse().expect("instante");
    servidor::enrutador(bd, RelojFijo::nuevo(hora))
}

fn base_viva() -> String {
    std::env::var("DATABASE_URL").expect("define DATABASE_URL con PostgreSQL 18")
}

async fn pedir(enrutador: Router, metodo: &str, ruta: &str) -> (StatusCode, String) {
    let pedido = Request::builder()
        .method(metodo)
        .uri(ruta)
        .body(Body::empty())
        .expect("pedido");
    let respuesta = enrutador.oneshot(pedido).await.expect("respuesta");
    let codigo = respuesta.status();
    let cuerpo = respuesta.into_body().collect().await.expect("cuerpo");
    (
        codigo,
        String::from_utf8(cuerpo.to_bytes().to_vec()).expect("texto"),
    )
}

#[tokio::test]
async fn con_la_base_viva_responde_200_con_la_hora_exacta_del_reloj() {
    let (codigo, cuerpo) = pedir(enrutador_con(&base_viva()).await, "GET", "/api/salud").await;
    assert_eq!(codigo, StatusCode::OK);
    let salud: Salud = serde_json::from_str(&cuerpo).expect("cuerpo del contrato");
    assert_eq!(salud.estado, EstadoServidor::Ok);
    assert_eq!(salud.base, EstadoBase::Ok);
    assert_eq!(salud.hora, HORA.parse::<Timestamp>().expect("instante"));
    assert!(!salud.version.is_empty());
    assert!(cuerpo.contains(&format!("\"hora\":\"{HORA}\"")), "{cuerpo}");
}

#[tokio::test]
async fn con_la_base_apagada_responde_503_sin_conexion() {
    let caida = enrutador_con("postgres://app:app@127.0.0.1:1/boticas").await;
    let (codigo, cuerpo) = pedir(caida, "GET", "/api/salud").await;
    assert_eq!(codigo, StatusCode::SERVICE_UNAVAILABLE);
    assert!(cuerpo.contains("\"base\":\"sin_conexion\""), "{cuerpo}");
    let salud: Salud = serde_json::from_str(&cuerpo).expect("cuerpo del contrato");
    assert_eq!(salud.estado, EstadoServidor::Degradado);
    assert_eq!(salud.hora, HORA.parse::<Timestamp>().expect("instante"));
}

#[tokio::test]
async fn todas_las_rutas_del_openapi_existen() {
    let documento = contratos::openapi_json().expect("contrato");
    let documento: serde_json::Value = serde_json::from_str(&documento).expect("json");
    let rutas = documento["paths"].as_object().expect("paths");
    assert!(!rutas.is_empty());
    for (ruta, operaciones) in rutas {
        for metodo in operaciones.as_object().expect("operaciones").keys() {
            let enrutador = enrutador_con(&base_viva()).await;
            let (codigo, _) = pedir(enrutador, &metodo.to_uppercase(), ruta).await;
            assert!(
                codigo != StatusCode::NOT_FOUND && codigo != StatusCode::METHOD_NOT_ALLOWED,
                "{metodo} {ruta} está en el contrato y el servidor responde {codigo}"
            );
        }
    }
}

#[tokio::test]
async fn una_ruta_que_no_esta_en_el_contrato_responde_404() {
    let (codigo, _) = pedir(enrutador_con(&base_viva()).await, "GET", "/api/no-existe").await;
    assert_eq!(codigo, StatusCode::NOT_FOUND);
}
