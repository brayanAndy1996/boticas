import { obtenerSalud, type Salud } from "@boticas/api-cliente";

export type Situacion =
  | { tipo: "cargando" }
  | { tipo: "bien"; salud: Salud }
  | { tipo: "sin_base"; salud: Salud }
  | { tipo: "sin_servidor" };

const ESPERA_MS = 8000;

export async function consultarSalud(): Promise<Situacion> {
  try {
    const { status, data } = await obtenerSalud({ cache: "no-store", signal: AbortSignal.timeout(ESPERA_MS) });
    if (status === 200 && data.base === "ok") return { tipo: "bien", salud: data };
    if (status === 503 && data.base === "sin_conexion") return { tipo: "sin_base", salud: data };
  } catch {
    // Sin red, tiempo agotado o una respuesta que no es del servidor (por ejemplo, de un proxy).
  }
  return { tipo: "sin_servidor" };
}
