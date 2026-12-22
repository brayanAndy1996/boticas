//! `cargo xtask` por su línea de órdenes: límites y módulo nuevo (sin compilarlo).

use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Output};

fn raiz() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .expect("raíz")
        .to_owned()
}

fn xtask(raiz: &Path, orden: &[&str]) -> Output {
    Command::new(env!("CARGO_BIN_EXE_xtask"))
        .arg("--raiz")
        .arg(raiz)
        .args(orden)
        .output()
        .expect("ejecutar xtask")
}

fn texto(bytes: &[u8]) -> String {
    String::from_utf8_lossy(bytes).into_owned()
}

#[test]
fn verificar_limites_pasa_en_el_repositorio() {
    let salida = xtask(&raiz(), &["verificar-limites"]);
    assert!(salida.status.success(), "{}", texto(&salida.stderr));
}

#[test]
fn verificar_limites_falla_si_el_sql_de_un_modulo_nombra_el_esquema_de_otro() {
    let salida = xtask(
        &raiz().join("xtask/casos/limites-malo"),
        &["verificar-limites"],
    );
    assert_eq!(salida.status.code(), Some(1));
    let error = texto(&salida.stderr);
    assert!(error.contains("esquema ajeno"), "{error}");
    assert!(error.contains("0001_venta__mala.sql"), "{error}");
}

/// Copia mínima del repositorio: el Cargo.toml de la raíz y las migraciones.
fn copia() -> tempfile::TempDir {
    let copia = tempfile::tempdir().expect("carpeta temporal");
    fs::copy(raiz().join("Cargo.toml"), copia.path().join("Cargo.toml")).expect("Cargo.toml");
    let destino = copia.path().join("crates/bd/migraciones");
    fs::create_dir_all(&destino).expect("migraciones");
    fs::copy(
        raiz().join("crates/bd/migraciones/0001_base.sql"),
        destino.join("0001_base.sql"),
    )
    .expect("migración");
    copia
}

#[test]
fn nuevo_modulo_crea_el_crate_su_prueba_y_su_migracion_con_esquema_propio() {
    let copia = copia();
    let salida = xtask(copia.path(), &["nuevo-modulo", "ejemplo"]);
    assert!(salida.status.success(), "{}", texto(&salida.stderr));

    let leer = |ruta: &str| {
        let contenido = fs::read_to_string(copia.path().join(ruta)).expect(ruta);
        assert!(
            !contenido.contains("{{"),
            "{ruta} quedó con campos sin rellenar"
        );
        contenido
    };
    assert!(leer("crates/mod-ejemplo/Cargo.toml").contains("name = \"mod-ejemplo\""));
    leer("crates/mod-ejemplo/src/lib.rs");
    leer("crates/mod-ejemplo/tests/ejemplo.rs");
    let sql = leer("crates/bd/migraciones/0002_ejemplo__inicial.sql");
    assert!(sql.contains("SCHEMA ejemplo"), "{sql}");
    assert!(leer("Cargo.toml").contains("\"crates/mod-ejemplo\""));
}

#[test]
fn nuevo_modulo_no_pisa_uno_existente_ni_acepta_nombres_invalidos() {
    let copia = copia();
    assert!(
        xtask(copia.path(), &["nuevo-modulo", "ejemplo"])
            .status
            .success()
    );
    let antes = fs::read_to_string(copia.path().join("Cargo.toml")).expect("Cargo.toml");
    for nombre in ["ejemplo", "Mal Nombre", "../fuera"] {
        let salida = xtask(copia.path(), &["nuevo-modulo", nombre]);
        assert!(!salida.status.success(), "{nombre}");
    }
    let despues = fs::read_to_string(copia.path().join("Cargo.toml")).expect("Cargo.toml");
    assert_eq!(antes, despues);
}
