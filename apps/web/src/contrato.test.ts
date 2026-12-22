import * as cliente from "@boticas/api-cliente";
import { describe, expect, it } from "vitest";

// CA-5: `pnpm tipos` falla si la directiva de abajo deja de ser necesaria, o sea, si una
// pantalla pudiera llamar a un endpoint que el contrato no tiene.
describe("cliente generado", () => {
  it("llamar a un endpoint inexistente no compila y tampoco existe al ejecutar", () => {
    // @ts-expect-error el contrato no tiene esta operación
    expect(cliente.obtenerInexistente).toBeUndefined();
  });

  it("la operación de salud apunta a la ruta del contrato", () => {
    expect(cliente.getObtenerSaludUrl()).toBe("/api/salud");
  });
});
