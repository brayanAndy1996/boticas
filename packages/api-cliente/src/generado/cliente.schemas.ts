/**
 * Generado, no editar.
 * Se regenera con: cargo xtask generar-contratos
 */
/**
 * Estado de la base de datos.
 */
export type EstadoBase = typeof EstadoBase[keyof typeof EstadoBase];


export const EstadoBase = {
  ok: 'ok',
  sin_conexion: 'sin_conexion',
} as const;

/**
 * `ok` acompaña al 200; `degradado`, al 503.
 */
export type EstadoServidor = typeof EstadoServidor[keyof typeof EstadoServidor];


export const EstadoServidor = {
  ok: 'ok',
  degradado: 'degradado',
} as const;

/**
 * Respuesta de `GET /api/salud`, con el mismo cuerpo en 200 y en 503.
 */
export interface Salud {
  /** Estado de la conexión con la base de datos. */
  base: EstadoBase;
  /** Estado general del servidor. */
  estado: EstadoServidor;
  /** Hora del servidor en UTC. */
  hora: string;
  /** Versión del servidor. */
  version: string;
}

