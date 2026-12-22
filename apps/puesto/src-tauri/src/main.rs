// Cáscara de Tauri: una ventana que muestra apps/puesto, sin órdenes propias.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

// `tauri::generate_context!` genera un `eprintln!`; no hay salida propia aquí.
#[allow(clippy::disallowed_macros)]
fn main() -> tauri::Result<()> {
    tauri::Builder::default().run(tauri::generate_context!())
}
