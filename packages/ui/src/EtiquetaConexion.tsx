import { Icono } from "./Icono.js";

export type EstadoConexion = "comprobando" | "conectado" | "sin_conexion";

const TEXTOS: Record<EstadoConexion, string> = {
  comprobando: "Comprobando",
  conectado: "Conectado",
  sin_conexion: "Sin conexión",
};

/** Estado de conexión en la cabecera: informa sin interrumpir. */
export function EtiquetaConexion({ estado, texto }: { estado: EstadoConexion; texto?: string }) {
  return (
    <span className={`ui-etiqueta ui-etiqueta--${estado}`}>
      <Icono nombre={estado === "sin_conexion" ? "sinNube" : "nube"} tamano={16} />
      {texto ?? TEXTOS[estado]}
    </span>
  );
}
