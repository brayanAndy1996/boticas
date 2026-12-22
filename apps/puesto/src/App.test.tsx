// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("muestra de caja", () => {
  it("se rotula como datos de ejemplo y no llama a la red", () => {
    const red = vi.fn();
    vi.stubGlobal("fetch", red);
    render(<App />);
    expect(screen.getByText("Datos de ejemplo")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Menú principal" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cobrar e imprimir" })).toBeTruthy();
    expect(screen.getByText("A cobrar").nextElementSibling?.textContent).toBe("S/ 12.60");
    expect(screen.getByText("− S/ 0.09")).toBeTruthy();
    expect(red).not.toHaveBeenCalled();
  });
});
