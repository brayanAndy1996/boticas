import type { ReactNode } from "react";
import { Icono } from "./Icono.js";

/** Las cuatro respuestas del sistema. El azul (`qf`) es exclusivo del químico farmacéutico. */
export type TipoRespuesta = "bloqueo" | "qf" | "aviso" | "correcto";

const NOMBRES: Record<TipoRespuesta, string> = {
  bloqueo: "Bloqueo",
  qf: "Necesita al químico farmacéutico",
  aviso: "Aviso",
  correcto: "Correcto",
};

export function Respuesta({ tipo, titulo, children }: { tipo: TipoRespuesta; titulo: string; children: ReactNode }) {
  return (
    <div className={`ui-respuesta ui-respuesta--${tipo}`} data-tipo={tipo}>
      <span className="ui-respuesta__icono">
        <Icono nombre={tipo} tamano={22} />
      </span>
      <div>
        <p className="ui-respuesta__titulo">
          <span className="ui-oculto">{NOMBRES[tipo]}: </span>
          {titulo}
        </p>
        <div className="ui-respuesta__texto">{children}</div>
      </div>
    </div>
  );
}
