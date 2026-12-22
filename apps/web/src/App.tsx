import { formatearFechaLima, formatearHoraLima } from "@boticas/formato";
import { Boton, EtiquetaConexion, Icono, MenuLateral, Respuesta, Tarjeta, type EstadoConexion } from "@boticas/ui";
import { useEffect, useState } from "react";
import { consultarSalud, type Situacion } from "./salud";

const CONEXION: Record<Situacion["tipo"], EstadoConexion> = {
  cargando: "comprobando",
  bien: "conectado",
  sin_base: "sin_conexion",
  sin_servidor: "sin_conexion",
};

function Resultado({ situacion }: { situacion: Situacion }) {
  switch (situacion.tipo) {
    case "cargando":
      return (
        <div className="cargando">
          <span className="cargando__giro" aria-hidden="true" />
          <p>Consultando el servidor…</p>
        </div>
      );
    case "bien":
      return (
        <Respuesta tipo="correcto" titulo="Todo en orden">
          El servidor y la base de datos responden.
        </Respuesta>
      );
    case "sin_base":
      return (
        <Respuesta tipo="aviso" titulo="Base de datos sin conexión">
          El servidor responde, pero no llega a su base. Vuelve a comprobar en un momento; si sigue igual, avisa a
          quien administra el sistema.
        </Respuesta>
      );
    case "sin_servidor":
      return (
        <Respuesta tipo="bloqueo" titulo="Sin conexión con el servidor">
          Falta respuesta del servidor. Revisa tu internet; si sigue igual, avisa a quien administra el sistema.
        </Respuesta>
      );
  }
}

function Detalle({ situacion }: { situacion: Situacion }) {
  if (situacion.tipo !== "bien" && situacion.tipo !== "sin_base") return null;
  const { salud } = situacion;
  return (
    <dl className="detalle">
      <div>
        <dt>Base de datos</dt>
        <dd>{salud.base === "ok" ? "Conectada" : "Sin conexión"}</dd>
      </div>
      <div>
        <dt>Hora del servidor (Lima)</dt>
        <dd>
          <time dateTime={salud.hora}>
            {formatearFechaLima(salud.hora)}, {formatearHoraLima(salud.hora)}
          </time>
        </dd>
      </div>
      <div>
        <dt>Versión</dt>
        <dd>{salud.version}</dd>
      </div>
    </dl>
  );
}

export function App() {
  const [situacion, setSituacion] = useState<Situacion>({ tipo: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    void consultarSalud().then((nueva) => {
      if (vigente) setSituacion(nueva);
    });
    return () => {
      vigente = false;
    };
  }, [intento]);

  const comprobar = () => {
    setSituacion({ tipo: "cargando" });
    setIntento((n) => n + 1);
  };

  return (
    <div className="marco">
      <MenuLateral activa="estado" opciones={[{ id: "estado", texto: "Estado", icono: "estado" }]} />
      <main>
        <header className="cabecera">
          <span className="cabecera__marca">
            <Icono nombre="marca" tamano={24} />
          </span>
          <div className="cabecera__titulo">
            <h1>Boticas</h1>
            <p>Estado del sistema</p>
          </div>
          <EtiquetaConexion estado={CONEXION[situacion.tipo]} />
        </header>
        <Tarjeta className="estado">
          <h2>Servidor</h2>
          <div role="status">
            <Resultado situacion={situacion} />
          </div>
          <Detalle situacion={situacion} />
          <Boton variante="principal" onClick={comprobar} aria-busy={situacion.tipo === "cargando"}>
            <Icono nombre="actualizar" />
            Comprobar de nuevo
          </Boton>
        </Tarjeta>
      </main>
    </div>
  );
}
