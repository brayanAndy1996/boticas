/**
 * Generado, no editar.
 * Se regenera con: cargo xtask generar-contratos
 */
import {
  faker
} from '@faker-js/faker';

import {
  HttpResponse,
  http
} from 'msw';
import type {
  HttpResponseResolver,
  RequestHandlerOptions
} from 'msw';

import {
  EstadoBase,
  EstadoServidor
} from './cliente.schemas';
import type {
  Salud
} from './cliente.schemas';


export const getObtenerSaludResponseMock = (overrideResponse: Partial<Extract<Salud, object>> = {}): Salud => ({base: faker.helpers.arrayElement(Object.values(EstadoBase)), estado: faker.helpers.arrayElement(Object.values(EstadoServidor)), hora: faker.date.past().toISOString().slice(0, 19) + 'Z', version: faker.string.alpha({length: {min: 10, max: 20}}), ...overrideResponse})


export const getObtenerSaludMockHandler = (overrideResponse?: Salud | ((info: Parameters<HttpResponseResolver>[0]) => Promise<Salud> | Salud), options?: RequestHandlerOptions) => {
  return http.get('*/api/salud', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getObtenerSaludResponseMock(),
      { status: 200
      })
  }, options)
}
export const getBoticasMock = () => [
  getObtenerSaludMockHandler()]
