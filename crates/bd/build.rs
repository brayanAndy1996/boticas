//! Recompila cuando cambia una migración: `migrate!` las incluye al compilar.
#![allow(clippy::disallowed_macros, clippy::print_stdout)]

fn main() {
    println!("cargo:rerun-if-changed=migraciones");
    println!("cargo:rerun-if-changed=migraciones-demo");
}
