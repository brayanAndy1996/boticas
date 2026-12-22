// CA-7. Direcciones por variable: URL_WEB y URL_PUESTO. Sin ellas se arranca `vite preview`
// (antes: `pnpm -r build`); sin URL_WEB, también el servidor en 8080, que necesita DATABASE_URL.
// Chromium propio: CHROMIUM_PATH.
import { defineConfig } from "@playwright/test";

const { URL_WEB, URL_PUESTO, CHROMIUM_PATH } = process.env;
const web = URL_WEB ?? "http://localhost:4173";
const puesto = URL_PUESTO ?? "http://localhost:4174";

const vista = (app: string, port: number) => ({
  command: `./node_modules/.bin/vite preview --port ${port} --strictPort`,
  cwd: `../../apps/${app}`,
  url: `http://localhost:${port}`,
  reuseExistingServer: false,
});

export default defineConfig({
  testDir: ".",
  outputDir: "../../target/e2e",
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    trace: "off",
    viewport: { width: 1440, height: 900 },
    launchOptions: CHROMIUM_PATH ? { executablePath: CHROMIUM_PATH } : {},
  },
  metadata: { web, puesto },
  webServer: [
    ...(URL_WEB
      ? []
      : [
          {
            command: "cargo run --locked -p servidor",
            cwd: "../..",
            port: 8080,
            reuseExistingServer: true,
            timeout: 300_000,
          },
          vista("web", 4173),
        ]),
    ...(URL_PUESTO ? [] : [vista("puesto", 4174)]),
  ],
});
