// Lo usa `cargo xtask generar-contratos`; no se ejecuta a mano.
const encabezado = () => [
  "Generado, no editar.",
  "Se regenera con: cargo xtask generar-contratos",
];

export default {
  boticas: {
    input: { target: "./openapi.json" },
    output: {
      client: "fetch",
      mode: "split",
      target: "./src/generado/cliente.ts",
      mock: { generators: [{ type: "msw" }] },
      clean: true,
      override: { header: encabezado },
    },
  },
};
