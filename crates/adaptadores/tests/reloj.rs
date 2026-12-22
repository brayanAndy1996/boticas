//! Relojes a través de la interfaz `Reloj`.

use adaptadores::reloj::{RelojFijo, RelojSistema};
use jiff::Timestamp;
use puertos::Reloj;

#[test]
fn el_reloj_fijo_siempre_da_el_mismo_instante_y_su_dia_de_lima() {
    let instante: Timestamp = "2026-12-22T03:00:00Z".parse().expect("instante");
    let reloj: Box<dyn Reloj> = Box::new(RelojFijo::nuevo(instante));
    assert_eq!(reloj.ahora(), instante);
    assert_eq!(reloj.ahora(), instante);
    assert_eq!(reloj.hoy_lima().to_string(), "2026-12-21");
}

#[test]
fn el_reloj_del_sistema_avanza_y_no_retrocede_entre_dos_lecturas() {
    let fecha_de_la_spec: Timestamp = "2026-01-01T00:00:00Z".parse().expect("instante");
    let primera = RelojSistema.ahora();
    let segunda = RelojSistema.ahora();
    assert!(primera > fecha_de_la_spec);
    assert!(segunda >= primera);
}
