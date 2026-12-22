import type { ButtonHTMLAttributes } from "react";

export type VarianteBoton = "principal" | "secundario" | "redondo";

export type PropiedadesBoton = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: VarianteBoton;
};

/** Una sola acción `principal` por pantalla. */
export function Boton({ variante = "secundario", type = "button", className, ...resto }: PropiedadesBoton) {
  const clases = ["ui-boton", `ui-boton--${variante}`, className].filter(Boolean).join(" ");
  return <button type={type} className={clases} {...resto} />;
}
