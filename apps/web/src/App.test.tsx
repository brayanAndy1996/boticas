// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

const HORA = "2026-12-22T04:30:00Z";

function servidorResponde(codigo: number, base: "ok" | "sin_conexion") {
  const cuerpo = JSON.stringify({ estado: base === "ok" ? "ok" : "degradado", version: "9.8.7", hora: HORA, base });
  const simulado = vi.fn(async () => new Response(cuerpo, { status: codigo }));
  vi.stubGlobal("fetch", simulado);
  return simulado;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("pantalla de estado", () => {
  it("con 200 muestra que todo está en orden, la hora de Lima y la versión", async () => {
    servidorResponde(200, "ok");
    render(<App />);
    expect(await screen.findByText("Todo en orden")).toBeTruthy();
    expect(screen.getByText("Conectada")).toBeTruthy();
    expect(screen.getByText("21/12/2026, 23:30")).toBeTruthy();
    expect(screen.getByText("9.8.7")).toBeTruthy();
  });

  it("con 503 avisa que la base no tiene conexión", async () => {
    servidorResponde(503, "sin_conexion");
    render(<App />);
    expect(await screen.findByText("Base de datos sin conexión")).toBeTruthy();
    expect(screen.queryByText("Todo en orden")).toBeNull();
  });

  it("sin respuesta del servidor lo dice y permite comprobar de nuevo", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("sin red"))));
    render(<App />);
    expect(await screen.findByText("Sin conexión con el servidor")).toBeTruthy();

    const simulado = servidorResponde(200, "ok");
    screen.getByRole("button", { name: "Comprobar de nuevo" }).click();
    expect(await screen.findByText("Todo en orden")).toBeTruthy();
    expect(simulado).toHaveBeenCalledOnce();
  });

  it("una respuesta que no es del servidor no se toma como buena", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>proxy</html>", { status: 502 })));
    render(<App />);
    expect(await screen.findByText("Sin conexión con el servidor")).toBeTruthy();
  });
});
