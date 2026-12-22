/** Único lugar que da formato a dinero y fechas. El dinero va en céntimos enteros. */

declare const marca: unique symbol;

export type Centimos = number & { readonly [marca]: "Centimos" };

export function centimos(valor: number): Centimos {
  if (!Number.isSafeInteger(valor)) {
    throw new RangeError(`Los céntimos deben ser un entero: ${valor}`);
  }
  return valor as Centimos;
}

/** «S/ 12.50», «S/ 1,284.60», «− S/ 0.09». */
export function formatearDinero(valor: Centimos): string {
  const total = Math.abs(valor);
  const resto = total % 100;
  const soles = String((total - resto) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const signo = valor < 0 ? "− " : "";
  return `${signo}S/ ${soles}.${String(resto).padStart(2, "0")}`;
}

const ZONA = "America/Lima";

const fecha = new Intl.DateTimeFormat("es-PE", {
  timeZone: ZONA,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const hora = new Intl.DateTimeFormat("es-PE", {
  timeZone: ZONA,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Fecha de Lima («22/12/2026») de un instante ISO 8601 con zona. */
export function formatearFechaLima(instante: string | Date): string {
  return fecha.format(new Date(instante));
}

/** Hora de Lima en 24 horas («14:05») de un instante ISO 8601 con zona. */
export function formatearHoraLima(instante: string | Date): string {
  return hora.format(new Date(instante));
}
