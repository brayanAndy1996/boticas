import { describe, expect, it } from "vitest";
import { centimos, formatearDinero, formatearFechaLima, formatearHoraLima } from "./src/index";

describe("dinero", () => {
  it.each([
    [0, "S/ 0.00"],
    [9, "S/ 0.09"],
    [1250, "S/ 12.50"],
    [99999, "S/ 999.99"],
    [128460, "S/ 1,284.60"],
    [123456789, "S/ 1,234,567.89"],
    [-9, "− S/ 0.09"],
    [-128460, "− S/ 1,284.60"],
  ])("%i céntimos se muestra como %s", (valor, texto) => {
    expect(formatearDinero(centimos(valor))).toBe(texto);
  });

  it.each([12.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 53])("rechaza %s porque no es un entero seguro", (valor) => {
    expect(() => centimos(valor)).toThrow(RangeError);
  });

  it("un número suelto no sirve como céntimos al compilar", () => {
    // @ts-expect-error falta pasar por centimos()
    expect(formatearDinero(100)).toBe("S/ 1.00");
  });
});

describe("fecha y hora de Lima", () => {
  it("antes de las 05:00 UTC todavía es el día anterior en Lima", () => {
    expect(formatearFechaLima("2026-12-22T04:59:00Z")).toBe("21/12/2026");
    expect(formatearHoraLima("2026-12-22T04:59:00Z")).toBe("23:59");
  });

  it("la medianoche de Lima se escribe 00:00, no 24:00", () => {
    expect(formatearFechaLima("2026-12-22T05:00:00Z")).toBe("22/12/2026");
    expect(formatearHoraLima("2026-12-22T05:00:00Z")).toBe("00:00");
  });
});
