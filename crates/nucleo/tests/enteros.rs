//! Dinero y cantidades: límites y desborde.

use nucleo::{Centimos, Desborde, Unidades};
use proptest::prelude::*;

macro_rules! pruebas_de_limites {
    ($modulo:ident, $tipo:ident) => {
        mod $modulo {
            use super::*;

            #[test]
            fn en_el_limite_superior_e_inferior_la_suma_y_la_resta_son_exactas() {
                let max = $tipo::nuevo(i64::MAX);
                let min = $tipo::nuevo(i64::MIN);
                let uno = $tipo::nuevo(1);
                assert_eq!($tipo::nuevo(i64::MAX - 1).sumar(uno), Ok(max));
                assert_eq!($tipo::nuevo(i64::MIN + 1).restar(uno), Ok(min));
                assert_eq!(max.sumar($tipo::nuevo(0)), Ok(max));
                assert_eq!(min.restar($tipo::nuevo(0)), Ok(min));
            }

            #[test]
            fn pasar_del_limite_devuelve_desborde_y_no_da_la_vuelta() {
                let max = $tipo::nuevo(i64::MAX);
                let min = $tipo::nuevo(i64::MIN);
                let uno = $tipo::nuevo(1);
                assert_eq!(max.sumar(uno), Err(Desborde));
                assert_eq!(min.restar(uno), Err(Desborde));
                assert_eq!($tipo::nuevo(0).restar(min), Err(Desborde));
                assert_eq!(max + uno, Err(Desborde));
                assert_eq!(min - uno, Err(Desborde));
            }

            proptest! {
                #[test]
                fn sumar_y_restar_coinciden_con_la_aritmetica_de_128_bits(a: i64, b: i64) {
                    let en_rango = |v: i128| i64::try_from(v).map($tipo::nuevo).map_err(|_| Desborde);
                    let (x, y) = ($tipo::nuevo(a), $tipo::nuevo(b));
                    prop_assert_eq!(x.sumar(y), en_rango(i128::from(a) + i128::from(b)));
                    prop_assert_eq!(x.restar(y), en_rango(i128::from(a) - i128::from(b)));
                    prop_assert_eq!(x + y, x.sumar(y));
                    prop_assert_eq!(x - y, x.restar(y));
                }
            }

            #[test]
            fn el_valor_por_defecto_es_cero_y_se_ordena_como_entero() {
                assert_eq!($tipo::default().valor(), 0);
                assert!($tipo::nuevo(-1) < $tipo::nuevo(0));
            }
        }
    };
}

pruebas_de_limites!(centimos, Centimos);
pruebas_de_limites!(unidades, Unidades);

#[test]
fn el_error_de_desborde_se_explica_en_espanol() {
    assert_eq!(
        Desborde.to_string(),
        "desborde en una operación con enteros"
    );
}
