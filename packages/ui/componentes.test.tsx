// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Boton, EtiquetaConexion, MenuLateral, Respuesta, type TipoRespuesta } from "./src/index";

afterEach(cleanup);

describe("componentes", () => {
  it.each<[TipoRespuesta, string]>([
    ["bloqueo", "Bloqueo"],
    ["qf", "Necesita al químico farmacéutico"],
    ["aviso", "Aviso"],
    ["correcto", "Correcto"],
  ])("la respuesta %s se entiende sin color: icono, nombre, título y texto", (tipo, nombre) => {
    const { container } = render(
      <Respuesta tipo={tipo} titulo="Título de prueba">
        Texto de prueba
      </Respuesta>,
    );
    expect(container.textContent).toContain(`${nombre}: Título de prueba`);
    expect(container.textContent).toContain("Texto de prueba");
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("el botón no envía formularios por defecto y atiende el clic", () => {
    const alPulsar = vi.fn();
    render(<Boton onClick={alPulsar}>Cobrar</Boton>);
    const boton = screen.getByRole("button", { name: "Cobrar" });
    expect(boton.getAttribute("type")).toBe("button");
    boton.click();
    expect(alPulsar).toHaveBeenCalledOnce();
  });

  it("la etiqueta de conexión dice su estado con palabras", () => {
    render(<EtiquetaConexion estado="sin_conexion" />);
    expect(screen.getByText("Sin conexión")).toBeTruthy();
  });

  it("el menú marca solo la opción activa", () => {
    render(
      <MenuLateral
        activa="b"
        opciones={[
          { id: "a", texto: "Vender", icono: "vender" },
          { id: "b", texto: "Recetas", icono: "recetas" },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: "Recetas" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: "Vender" }).getAttribute("aria-current")).toBeNull();
  });
});
