//! El binario real: arranca solo con `DATABASE_URL` y no deja escapar datos sembrados (canario).

// El canario necesita una clave de base propia; para crear ese rol se usa una conexión directa.
#![allow(clippy::disallowed_types)]

use std::fs::File;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::PathBuf;
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use nucleo::{DatoPersonal, Secreto};
use sqlx::{AssertSqlSafe, Connection, PgConnection};

const PIN: &str = "PINcanario739154";
const CLAVE: &str = "ClaveCanarioZx93qLm";
const NOMBRE: &str = "RosauraCanarioQuispe";

fn binario() -> Command {
    let mut orden = Command::new(env!("CARGO_BIN_EXE_servidor"));
    orden.env_clear();
    orden
}

fn admin() -> String {
    std::env::var("DATABASE_URL").expect("define DATABASE_URL con PostgreSQL 18")
}

/// La dirección de administración con otro usuario y clave.
fn direccion(usuario: &str, clave: &str) -> String {
    let admin = admin();
    let (esquema, resto) = admin.split_once("://").expect("esquema");
    let resto = resto.rsplit_once('@').map_or(resto, |(_, r)| r);
    format!("{esquema}://{usuario}:{clave}@{resto}")
}

fn temporal() -> PathBuf {
    static N: AtomicU32 = AtomicU32::new(0);
    std::env::temp_dir().join(format!(
        "t10-servidor-{}-{}.log",
        std::process::id(),
        N.fetch_add(1, Ordering::SeqCst)
    ))
}

struct Servidor {
    proceso: Child,
    puerto: u16,
    registro: PathBuf,
}

impl Servidor {
    fn arrancar(url: &str, extra: &[(&str, &str)]) -> Self {
        let puerto = TcpListener::bind("127.0.0.1:0")
            .and_then(|l| l.local_addr())
            .expect("puerto libre")
            .port();
        let registro = temporal();
        let salida = File::create(&registro).expect("registro");
        let proceso = binario()
            .env("DATABASE_URL", url)
            .env("PUERTO", puerto.to_string())
            .envs(extra.iter().copied())
            .stdout(Stdio::from(salida.try_clone().expect("registro")))
            .stderr(Stdio::from(salida))
            .spawn()
            .expect("arrancar");
        let servidor = Self {
            proceso,
            puerto,
            registro,
        };
        for _ in 0..200 {
            if TcpStream::connect(("127.0.0.1", puerto)).is_ok() {
                return servidor;
            }
            std::thread::sleep(Duration::from_millis(50));
        }
        panic!("el servidor no abrió el puerto");
    }

    /// Envía una petición HTTP/1.1 y devuelve la respuesta completa.
    fn pedir(&self, linea: &str, cabeceras: &str, cuerpo: &str) -> String {
        let mut conexion = TcpStream::connect(("127.0.0.1", self.puerto)).expect("conectar");
        conexion
            .set_read_timeout(Some(Duration::from_secs(20)))
            .expect("espera");
        write!(
            conexion,
            "{linea} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n{cabeceras}Content-Length: {}\r\n\r\n{cuerpo}",
            cuerpo.len()
        )
        .expect("enviar");
        let mut respuesta = String::new();
        conexion.read_to_string(&mut respuesta).expect("leer");
        respuesta
    }

    /// Pide el apagado con SIGTERM y devuelve los registros.
    fn apagar(mut self) -> String {
        let estado = Command::new("kill")
            .args(["-TERM", &self.proceso.id().to_string()])
            .status()
            .expect("kill");
        assert!(estado.success());
        let salida = self.proceso.wait().expect("esperar");
        assert!(salida.success(), "apagado no ordenado: {salida}");
        std::fs::read_to_string(&self.registro).expect("registro")
    }
}

impl Drop for Servidor {
    fn drop(&mut self) {
        let _ = self.proceso.kill();
        let _ = self.proceso.wait();
        let _ = std::fs::remove_file(&self.registro);
    }
}

fn sin_canarios(texto: &str, donde: &str) {
    for canario in [PIN, CLAVE, NOMBRE] {
        if let Some(linea) = texto.lines().find(|l| l.contains(canario)) {
            panic!("{canario} aparece en {donde}: {linea}");
        }
    }
}

/// Peticiones que llevan los datos sembrados en cabeceras, consulta y cuerpo.
fn pedir_con_canarios(servidor: &Servidor) -> String {
    let cabeceras = format!(
        "Authorization: Bearer {PIN}\r\nX-Nombre: {NOMBRE}\r\nCookie: clave={CLAVE}\r\nContent-Type: application/json\r\n"
    );
    let cuerpo = format!("{{\"pin\":\"{PIN}\",\"clave\":\"{CLAVE}\",\"nombre\":\"{NOMBRE}\"}}");
    let consulta = format!("pin={PIN}&clave={CLAVE}&nombre={NOMBRE}");
    [
        format!("GET /api/salud?{consulta}"),
        "POST /api/salud".to_owned(),
        "POST /api/no-existe".to_owned(),
    ]
    .iter()
    .map(|linea| servidor.pedir(linea, &cabeceras, &cuerpo))
    .collect()
}

#[test]
fn arranca_solo_con_database_url_y_se_apaga_con_sigterm() {
    let servidor = Servidor::arrancar(&admin(), &[]);
    let respuesta = servidor.pedir("GET /api/salud", "", "");
    assert!(respuesta.starts_with("HTTP/1.1 200"), "{respuesta}");
    assert!(respuesta.contains("\"base\":\"ok\""), "{respuesta}");
    servidor.apagar();
}

#[test]
fn sin_database_url_no_arranca_y_dice_que_variable_falta() {
    for orden in ["servir", "migrar"] {
        let salida = binario().arg(orden).output().expect("ejecutar");
        assert!(!salida.status.success());
        let error = String::from_utf8_lossy(&salida.stderr);
        assert!(error.contains("DATABASE_URL"), "{error}");
    }
}

#[tokio::test(flavor = "multi_thread")]
async fn canario_con_trace_no_registra_pin_nombre_ni_la_clave_de_la_base() {
    let rol = format!("t10_canario_{}", std::process::id());
    let mut conexion = PgConnection::connect(&admin())
        .await
        .expect("administración");
    sqlx::raw_sql(AssertSqlSafe(format!(
        "DROP ROLE IF EXISTS {rol}; CREATE ROLE {rol} LOGIN PASSWORD '{CLAVE}'"
    )))
    .execute(&mut conexion)
    .await
    .expect("rol canario");

    let resultado = std::panic::catch_unwind(|| {
        // Clave correcta (conexión que funciona) y clave rechazada (camino de error).
        for (url, esperado) in [
            (direccion(&rol, CLAVE), "HTTP/1.1 200"),
            (direccion("app", CLAVE), "HTTP/1.1 503"),
        ] {
            let servidor = Servidor::arrancar(&url, &[("RUST_LOG", "trace")]);
            let salud = servidor.pedir("GET /api/salud", "", "");
            assert!(salud.starts_with(esperado), "{salud}");
            sin_canarios(&salud, "la respuesta de salud");
            sin_canarios(&pedir_con_canarios(&servidor), "las respuestas");
            let registro = servidor.apagar();
            assert!(
                registro.contains("TRACE") || registro.contains("DEBUG"),
                "RUST_LOG=trace no surtió efecto: {registro}"
            );
            sin_canarios(&registro, "los registros");
        }
    });

    sqlx::raw_sql(AssertSqlSafe(format!("DROP ROLE {rol}")))
        .execute(&mut conexion)
        .await
        .expect("borrar el rol canario");
    if let Err(panico) = resultado {
        std::panic::resume_unwind(panico);
    }
}

#[test]
fn canario_los_errores_de_arranque_no_repiten_la_direccion_de_la_base() {
    let direcciones = [
        format!("mysql://app:{CLAVE}@127.0.0.1:1/x"),
        CLAVE.to_owned(),
        format!("postgres://app:{CLAVE}@[sin-cerrar/x"),
        format!("postgres://app:{CLAVE}@127.0.0.1:no-es-puerto/x"),
        format!("postgres://app:{CLAVE}@127.0.0.1:1/x?sslmode={CLAVE}x"),
        format!("postgres://app:{CLAVE}@127.0.0.1:1/x"),
    ];
    for url in &direcciones {
        // `migrar` conecta de inmediato, así que todas estas fallan y terminan.
        let salida = binario()
            .arg("migrar")
            .env("DATABASE_URL_MIGRADOR", url)
            .env("RUST_LOG", "trace")
            .output()
            .expect("ejecutar");
        assert!(!salida.status.success(), "{url}");
        let texto = format!(
            "{}{}",
            String::from_utf8_lossy(&salida.stdout),
            String::from_utf8_lossy(&salida.stderr)
        );
        for linea in texto.lines() {
            assert!(!linea.contains(&format!(":{CLAVE}@")), "{linea}");
            assert!(!linea.contains(CLAVE), "{url} -> {linea}");
        }
    }
}

#[derive(Clone, Default)]
struct Memoria(Arc<Mutex<Vec<u8>>>);

impl Write for Memoria {
    fn write(&mut self, datos: &[u8]) -> std::io::Result<usize> {
        self.0.lock().expect("memoria").extend_from_slice(datos);
        Ok(datos.len())
    }

    fn flush(&mut self) -> std::io::Result<()> {
        Ok(())
    }
}

#[test]
fn canario_secreto_y_dato_personal_no_llegan_a_registros_ni_errores() {
    #[derive(Debug)]
    #[allow(dead_code)]
    struct Venta {
        pin: Secreto,
        clave: Secreto,
        cliente: DatoPersonal,
    }
    let venta = Venta {
        pin: Secreto::nuevo(PIN),
        clave: Secreto::nuevo(CLAVE),
        cliente: DatoPersonal::nuevo(NOMBRE),
    };
    let memoria = Memoria::default();
    let destino = memoria.clone();
    let suscriptor = tracing_subscriber::fmt()
        .with_max_level(tracing::Level::TRACE)
        .with_writer(move || destino.clone())
        .finish();
    tracing::subscriber::with_default(suscriptor, || {
        tracing::info!(?venta, pin = %venta.pin, cliente = %venta.cliente, "venta {venta:?}");
        let _tramo = tracing::info_span!("venta", clave = ?venta.clave).entered();
        tracing::error!("fallo con {venta:#?}");
    });
    let registro = String::from_utf8(memoria.0.lock().expect("memoria").clone()).expect("texto");
    assert!(registro.contains("***"), "{registro}");
    sin_canarios(&registro, "los registros");
    let error = std::io::Error::other(format!("no se pudo cobrar: {venta:?}")).to_string();
    sin_canarios(&error, "el error");
}
