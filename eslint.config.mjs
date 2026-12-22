// Convenciones 9 y límites entre carpetas (docs/03-arquitectura.md, 3.4 y 4). Casos en reglas/casos.mjs.
import path from "node:path";
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

const RED = "Llama al servidor con el cliente generado de @boticas/api-cliente.";
const PUENTE = "No uses @tauri-apps/api aquí: usa el cliente generado.";

const carpeta = (ruta) => /^(apps|packages)\/([^/]+)/.exec(ruta)?.slice(1).join("/");

// Limites entre carpetas, por nombre de paquete (@boticas/x) o por ruta relativa, sin necesitar compilar.
const limites = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      appDeApp: "Una app no importa de otra app: mueve lo común a packages/.",
      paqueteDeApp: "Un paquete no importa de apps/: recibe el dato o la función como parámetro.",
      uiDeApi: "ui no importa de api-cliente: recibe los datos por propiedades desde la app.",
    },
  },
  create(context) {
    const archivo = path.relative(context.cwd, context.filename).split(path.sep).join("/");
    const origen = carpeta(archivo);
    if (!origen) return {};
    const paquetes = { web: "apps/web", puesto: "apps/puesto" };
    const revisar = (nodo) => {
      const de = nodo?.value;
      if (typeof de !== "string") return;
      const nombre = /^@boticas\/([^/]+)/.exec(de)?.[1];
      let destino;
      if (nombre) destino = paquetes[nombre] ?? `packages/${nombre}`;
      else if (de.startsWith(".")) destino = carpeta(path.posix.join(path.posix.dirname(archivo), de));
      if (!destino || destino === origen) return;
      let messageId;
      if (destino.startsWith("apps/")) messageId = origen.startsWith("apps/") ? "appDeApp" : "paqueteDeApp";
      else if (origen === "packages/ui" && destino === "packages/api-cliente") messageId = "uiDeApi";
      if (messageId) context.report({ node: nodo, messageId });
    };
    const fuente = (n) => revisar(n.source);
    return {
      ImportDeclaration: fuente,
      ExportNamedDeclaration: fuente,
      ExportAllDeclaration: fuente,
      ImportExpression: fuente,
      TSImportType: (n) => revisar(n.source ?? n.argument?.literal),
    };
  },
};

// Antepone un mensaje en español a los de eslint-plugin-react-hooks.
const enEspanol = (regla, texto) => ({
  meta: regla.meta,
  create(context) {
    const report = ({ messageId, data, message, ...resto }) => {
      delete resto.suggest; // las sugerencias automáticas solo admiten messageId del plugin
      const original = message ?? regla.meta.messages[messageId].replace(/\{\{\s*(\w+)\s*\}\}/g, (_m, k) => data?.[k] ?? "");
      context.report({ ...resto, message: `${texto} (${original})` });
    };
    return regla.create(Object.create(context, { report: { value: report } }));
  },
});

const hooks = {
  rules: {
    "rules-of-hooks": enEspanol(
      reactHooks.rules["rules-of-hooks"],
      "Llama los hooks siempre y en el mismo orden, al inicio del componente.",
    ),
    "exhaustive-deps": enEspanol(
      reactHooks.rules["exhaustive-deps"],
      "Declara en las dependencias todo lo que el hook usa.",
    ),
  },
};

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/target/**",
      "**/coverage/**",
      "apps/puesto/src-tauri/**",
      "packages/api-cliente/src/generado/**",
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  {
    files: ["**/*.{ts,tsx,js,jsx}"],
    plugins: { "react-hooks": hooks },
    rules: { "react-hooks/rules-of-hooks": "error", "react-hooks/exhaustive-deps": "error" },
  },
  {
    files: ["apps/**", "packages/**"],
    plugins: { boticas: { rules: { limites } } },
    rules: { "boticas/limites": "error" },
  },
  {
    files: ["apps/**", "packages/**"],
    ignores: ["packages/api-cliente/**"],
    rules: {
      "no-restricted-globals": ["error", { name: "fetch", message: RED }, { name: "XMLHttpRequest", message: RED }],
      "no-restricted-properties": [
        "error",
        ...["window", "globalThis", "self"].flatMap((object) =>
          ["fetch", "XMLHttpRequest"].map((property) => ({ object, property, message: RED })),
        ),
      ],
      "no-restricted-imports": ["error", { patterns: [{ regex: "^@tauri-apps/api(/|$)", message: PUENTE }] }],
      "no-restricted-syntax": [
        "error",
        { selector: "ImportExpression[source.value=/^@tauri-apps.api/]", message: PUENTE },
      ],
    },
  },
);
