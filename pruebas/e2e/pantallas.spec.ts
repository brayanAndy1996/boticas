import { expect, test, type Page } from "@playwright/test";

const VERDE_HOJA = "rgb(23, 120, 78)";

/** Anota toda petición que salga a otro origen. */
function vigilar(page: Page, direccion: string) {
  const ajenas: string[] = [];
  const propio = new URL(direccion).origin;
  page.on("request", (pedido) => {
    const url = new URL(pedido.url());
    if (url.protocol !== "data:" && url.protocol !== "blob:" && url.origin !== propio) ajenas.push(pedido.url());
  });
  return ajenas;
}

async function comprobarEstilo(page: Page, boton: string) {
  const principal = page.getByRole("button", { name: boton });
  await expect(principal).toHaveCSS("background-color", VERDE_HOJA);
  await expect(principal).toHaveCSS("font-family", /^"?Figtree/);
  await expect(page.locator("body")).toHaveCSS("font-family", /^"?Figtree/);
  // La letra se sirve con la aplicación y llega a cargarse.
  const cargada = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some((f) => f.family.includes("Figtree") && f.status === "loaded");
  });
  expect(cargada).toBe(true);
}

test("la web usa el estilo, no pide nada fuera y muestra el estado que devuelve el servidor", async ({ page }) => {
  const direccion = String(test.info().config.metadata.web);
  const ajenas = vigilar(page, direccion);
  const respuesta = page.waitForResponse((r) => new URL(r.url()).pathname === "/api/salud");
  await page.goto(direccion);

  const salud = await respuesta;
  expect([200, 503]).toContain(salud.status());
  const cuerpo = (await salud.json()) as { base: string; version: string };
  const esperado = cuerpo.base === "ok" ? "Todo en orden" : "Base de datos sin conexión";
  await expect(page.getByRole("status")).toContainText(esperado);
  await expect(page.getByText(cuerpo.version, { exact: true })).toBeVisible();

  await comprobarEstilo(page, "Comprobar de nuevo");
  expect(ajenas).toEqual([]);
});

test("la web muestra sin conexión de base cuando el servidor responde 503", async ({ page }) => {
  await page.route("**/api/salud", (ruta) =>
    ruta.fulfill({
      status: 503,
      json: { estado: "degradado", version: "0.0.0", hora: "2026-12-22T15:00:00Z", base: "sin_conexion" },
    }),
  );
  await page.goto(String(test.info().config.metadata.web));
  await expect(page.getByRole("status")).toContainText("Base de datos sin conexión");
});

test("la web cabe en un celular de 390 px sin desplazamiento horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(String(test.info().config.metadata.web));
  await expect(page.getByRole("button", { name: "Comprobar de nuevo" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("el puesto usa el estilo y no pide nada fuera", async ({ page }) => {
  const direccion = String(test.info().config.metadata.puesto);
  const ajenas = vigilar(page, direccion);
  await page.goto(direccion);
  await expect(page.getByText("Datos de ejemplo")).toBeVisible();
  await comprobarEstilo(page, "Cobrar e imprimir");
  await page.waitForLoadState("networkidle");
  expect(ajenas).toEqual([]);
});
