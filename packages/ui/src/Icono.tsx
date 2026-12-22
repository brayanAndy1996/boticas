const TRAZOS = {
  marca: "M10.5 20.5a4.95 4.95 0 0 1-7-7l10-10a4.95 4.95 0 0 1 7 7zM8.5 8.5l7 7",
  vender: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  recetas: "M9 4H6v17h12V4h-3M9 3h6v3H9zM9 11h6M9 15h6",
  inventario: "M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9",
  resumen: "M5 20v-7M12 20V4M19 20v-11",
  calidad: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5",
  estado: "M3 12h4l3 8 4-16 3 8h4",
  buscar: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.500 4.500",
  nube: "M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.500a4.300 4.300 0 0 1-.5 8.500z",
  sinNube: "M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.500a4.300 4.300 0 0 1-.5 8.500zM4 4l16 16",
  mas: "M12 5v14M5 12h14",
  menos: "M5 12h14",
  correcto: "M5 12.500l4.500 4.500L19 7",
  aviso: "M12 4l9 16H3zM12 10v4M12 17v.01",
  bloqueo: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
  qf: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v8M8 12h8",
  reloj: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2",
  actualizar: "M20 11a8 8 0 1 0-2.300 6.700M20 5v6h-6",
} as const;

export type NombreIcono = keyof typeof TRAZOS;

/** Icono decorativo: el texto que lo acompaña es el que lo nombra. */
export function Icono({ nombre, tamano = 20 }: { nombre: NombreIcono; tamano?: number }) {
  return (
    <svg
      className="ui-icono"
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}
