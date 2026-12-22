//! Día de Lima a partir de un instante UTC. CA-2 corre esto con dos zonas del equipo.

use jiff::Timestamp;
use nucleo::FechaLima;

fn dia(instante: &str) -> String {
    let instante: Timestamp = instante.parse().expect("instante de prueba");
    FechaLima::desde_utc(instante).to_string()
}

#[test]
fn el_dia_de_lima_cambia_a_las_cinco_de_la_manana_utc() {
    assert_eq!(dia("2026-12-22T04:59:59.999999999Z"), "2026-12-21");
    assert_eq!(dia("2026-12-22T05:00:00Z"), "2026-12-22");
}

#[test]
fn el_cambio_de_mes_y_de_anio_sigue_a_lima_y_no_a_utc() {
    assert_eq!(dia("2027-01-01T04:59:59Z"), "2026-12-31");
    assert_eq!(dia("2027-01-01T05:00:00Z"), "2027-01-01");
    assert_eq!(dia("2028-03-01T04:00:00Z"), "2028-02-29");
}

#[test]
fn en_enero_de_1990_hubo_horario_de_verano_y_la_base_de_zonas_lo_sabe() {
    // Con UTC-5 fijo daría 14/01; con la base de zonas incluida (UTC-4) es el 15.
    assert_eq!(dia("1990-01-15T04:30:00Z"), "1990-01-15");
}

#[test]
fn el_dia_entregado_coincide_con_el_texto_y_se_puede_ordenar() {
    let antes = FechaLima::desde_utc("2026-12-22T04:00:00Z".parse().expect("instante"));
    let despues = FechaLima::desde_utc("2026-12-22T06:00:00Z".parse().expect("instante"));
    assert!(antes < despues);
    assert_eq!(antes.dia(), jiff::civil::date(2026, 12, 21));
}
