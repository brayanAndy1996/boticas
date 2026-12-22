//! `Secreto` y `DatoPersonal` no se muestran por accidente.

use nucleo::{DatoPersonal, Secreto};

macro_rules! prueba_de_reserva {
    ($nombre:ident, $tipo:ident) => {
        #[test]
        fn $nombre() {
            let valor = $tipo::nuevo("canario-83412");
            let copia = valor.clone();
            for texto in [
                format!("{valor}"),
                format!("{valor:?}"),
                format!("{valor:#?}"),
                format!("{:?}", Some(&copia)),
                format!("{:?}", vec![copia.clone()]),
            ] {
                assert!(texto.contains("***"), "{texto}");
                assert!(!texto.contains("canario"), "{texto}");
            }
            assert_eq!(copia.exponer(), "canario-83412");
        }
    };
}

prueba_de_reserva!(un_secreto_siempre_se_imprime_como_asteriscos, Secreto);
prueba_de_reserva!(
    un_dato_personal_siempre_se_imprime_como_asteriscos,
    DatoPersonal
);
