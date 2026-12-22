import { Icono, type NombreIcono } from "./Icono.js";

export type OpcionMenu = { id: string; texto: string; icono: NombreIcono };

/** Menú de escritorio, de 96 px. */
export function MenuLateral({ opciones, activa }: { opciones: readonly OpcionMenu[]; activa: string }) {
  return (
    <nav className="ui-menu" aria-label="Menú principal">
      <span className="ui-menu__marca">
        <Icono nombre="marca" tamano={26} />
      </span>
      <ul>
        {opciones.map((o) => (
          <li key={o.id}>
            <button type="button" className="ui-menu__opcion" aria-current={o.id === activa ? "page" : undefined}>
              <Icono nombre={o.icono} tamano={22} />
              {o.texto}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
