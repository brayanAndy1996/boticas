/**
 * Generado, no editar.
 * Se regenera con: cargo xtask generar-contratos
 */
import type {
  Salud
} from './cliente.schemas';


export type obtenerSaludResponse200 = {
  data: Salud
  status: 200
}

export type obtenerSaludResponse503 = {
  data: Salud
  status: 503
}

export type obtenerSaludResponseSuccess = (obtenerSaludResponse200) & {
  headers: Headers;
};
export type obtenerSaludResponseError = (obtenerSaludResponse503) & {
  headers: Headers;
};

export type obtenerSaludResponse = (obtenerSaludResponseSuccess | obtenerSaludResponseError)

export const getObtenerSaludUrl = () => {




  return `/api/salud`
}

/**
 * @summary Estado del servidor y de su base de datos.
 */
export const obtenerSalud = async ( options?: RequestInit): Promise<obtenerSaludResponse> => {

  const res = await fetch(getObtenerSaludUrl(),
  {
    ...options,
    method: 'GET'


  }
)


  const body = [204, 205, 304].includes(res.status) ? null : await res.text();

  const data: obtenerSaludResponse['data'] = body ? JSON.parse(body) : {}
  return { data, status: res.status, headers: res.headers } as obtenerSaludResponse
}



