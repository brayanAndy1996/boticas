//! `servidor servir` (por defecto) atiende la API; `servidor migrar` actualiza la base.

use std::future::Future;
use std::net::Ipv4Addr;

use adaptadores::reloj::RelojSistema;
use anyhow::{Context, anyhow};
use bd::Bd;
use clap::{Parser, Subcommand};
use nucleo::Secreto;
use tokio::net::TcpListener;
use tracing_subscriber::EnvFilter;

const PUERTO_POR_DEFECTO: u16 = 8080;

#[derive(Parser)]
#[command(about = "Servidor de Boticas")]
struct Argumentos {
    #[command(subcommand)]
    orden: Option<Orden>,
}

#[derive(Subcommand)]
enum Orden {
    /// Atiende la API. Lee DATABASE_URL y PUERTO.
    Servir,
    /// Aplica las migraciones. Lee DATABASE_URL_MIGRADOR.
    Migrar,
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let orden = Argumentos::parse().orden.unwrap_or(Orden::Servir);
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")),
        )
        .init();
    match orden {
        Orden::Servir => servir().await,
        Orden::Migrar => migrar().await,
    }
}

async fn servir() -> anyhow::Result<()> {
    let bd = conectar("DATABASE_URL").await?;
    let puerto = puerto()?;
    let escucha = TcpListener::bind((Ipv4Addr::UNSPECIFIED, puerto))
        .await
        .with_context(|| format!("no se pudo abrir el puerto {puerto}; cambia PUERTO"))?;
    let apagado = apagado()?;
    tracing::info!(puerto, "servidor atendiendo");
    axum::serve(escucha, servidor::enrutador(bd, RelojSistema))
        .with_graceful_shutdown(apagado)
        .await
        .context("el servidor se detuvo con un error")?;
    tracing::info!("servidor detenido");
    Ok(())
}

async fn migrar() -> anyhow::Result<()> {
    conectar("DATABASE_URL_MIGRADOR")
        .await?
        .migrar()
        .await
        .context("no se pudieron aplicar las migraciones")?;
    tracing::info!("migraciones aplicadas");
    Ok(())
}

/// La dirección lleva la clave: ningún error repite su contenido.
async fn conectar(variable: &str) -> anyhow::Result<Bd> {
    let url = std::env::var(variable)
        .map(Secreto::nuevo)
        .map_err(|_| anyhow!("falta la variable {variable} o no es texto válido"))?;
    let invalida = || anyhow!("{variable} no es una dirección de PostgreSQL válida");
    // SQLx acepta cualquier esquema y, con uno ajeno, conectaría a localhost.
    if !["postgres://", "postgresql://"]
        .iter()
        .any(|esquema| url.exponer().starts_with(esquema))
    {
        return Err(invalida());
    }
    Bd::conectar(url.exponer()).await.map_err(|_| invalida())
}

fn puerto() -> anyhow::Result<u16> {
    match std::env::var("PUERTO") {
        Ok(texto) => texto
            .parse()
            .context("PUERTO debe ser un número entre 0 y 65535"),
        Err(std::env::VarError::NotPresent) => Ok(PUERTO_POR_DEFECTO),
        Err(error) => Err(error).context("PUERTO no es texto válido"),
    }
}

/// Se resuelve al llegar SIGTERM o Ctrl+C.
#[cfg(unix)]
fn apagado() -> anyhow::Result<impl Future<Output = ()>> {
    use tokio::signal::unix::{SignalKind, signal};

    let mut terminar = signal(SignalKind::terminate()).context("no se pudo atender SIGTERM")?;
    let mut interrumpir = signal(SignalKind::interrupt()).context("no se pudo atender SIGINT")?;
    Ok(async move {
        tokio::select! {
            _ = terminar.recv() => {}
            _ = interrumpir.recv() => {}
        }
        tracing::info!("apagando");
    })
}

/// Se resuelve al llegar Ctrl+C.
#[cfg(not(unix))]
fn apagado() -> anyhow::Result<impl Future<Output = ()>> {
    let mut interrumpir = tokio::signal::windows::ctrl_c().context("no se pudo atender Ctrl+C")?;
    Ok(async move {
        interrumpir.recv().await;
        tracing::info!("apagando");
    })
}
