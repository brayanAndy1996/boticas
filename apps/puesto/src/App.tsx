import { formatearDinero } from "@boticas/formato";
import { Boton, EtiquetaConexion, Icono, MenuLateral, Tarjeta } from "@boticas/ui";
import { CATEGORIAS, EN_ESPERA, LINEAS, MEDIOS_DE_PAGO, MENU, PRODUCTOS, TOTALES } from "./ejemplo";

function Catalogo() {
  return (
    <main className="catalogo">
      <h1 className="ui-oculto">Caja</h1>
      <div className="barra">
        <label className="buscador">
          <Icono nombre="buscar" />
          <span className="ui-oculto">Buscar producto</span>
          <input type="search" placeholder="Escanea o escribe para buscar" />
        </label>
        <span className="ui-etiqueta rotulo">
          <Icono nombre="aviso" tamano={16} />
          Datos de ejemplo
        </span>
        <span className="ui-etiqueta turno">
          <Icono nombre="qf" tamano={16} />
          F. Rojas en turno
        </span>
        <EtiquetaConexion estado="conectado" texto="Todo enviado" />
      </div>

      <div className="filtros">
        <h2>Frecuentes</h2>
        {CATEGORIAS.map((c, i) => (
          <button key={c} type="button" className="filtro" aria-pressed={i === 0}>
            {c}
          </button>
        ))}
      </div>

      <ul className="productos">
        {PRODUCTOS.map((p) => (
          <li key={p.nombre} className="producto">
            <div className="producto__envase">
              <img src={p.dibujo} alt="" />
              {p.receta && <span className="producto__receta">Con receta</span>}
            </div>
            <h3>{p.nombre}</h3>
            <p className="apoyo">{p.forma}</p>
            <div className="producto__pie">
              <p>
                <strong>{formatearDinero(p.precio)}</strong>
                <span className="apoyo">por {p.por}</span>
              </p>
              <Boton variante="redondo" aria-label={`Agregar ${p.nombre}`}>
                <Icono nombre="mas" />
              </Boton>
            </div>
          </li>
        ))}
      </ul>

      <section aria-labelledby="en-espera">
        <h2 id="en-espera">Ventas en espera</h2>
        <ul className="esperas">
          {EN_ESPERA.map((v) => (
            <li key={v.titulo}>
              <Tarjeta className={v.qf ? "espera espera--qf" : "espera"}>
                <span className="espera__icono">
                  <Icono nombre={v.qf ? "bloqueo" : "reloj"} />
                </span>
                <div>
                  <h3>{v.titulo}</h3>
                  <p className="apoyo">{v.detalle}</p>
                </div>
                <strong>{formatearDinero(v.importe)}</strong>
              </Tarjeta>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function VentaActual() {
  return (
    <aside className="venta" aria-labelledby="venta-actual">
      <header className="venta__cabecera">
        <div>
          <h2 id="venta-actual">Venta actual</h2>
          <p className="apoyo">Caja 1 · Luis · serie B001 · ejemplo</p>
        </div>
        <Boton>Vaciar</Boton>
      </header>

      <ul className="lineas">
        {LINEAS.map((l) => (
          <li key={l.nombre} className="linea">
            <div className="linea__titulo">
              <div>
                <h3>{l.nombre}</h3>
                <p className="apoyo">{l.lote}</p>
              </div>
              <strong>{formatearDinero(l.importe)}</strong>
            </div>
            <div className="linea__controles">
              <div className="presentaciones" role="group" aria-label={`Presentación de ${l.nombre}`}>
                {l.presentaciones.map((p) => (
                  <button key={p} type="button" aria-pressed={p === l.elegida}>
                    {p}
                  </button>
                ))}
              </div>
              <Boton className="menos" aria-label={`Quitar uno de ${l.nombre}`}>
                <Icono nombre="menos" />
              </Boton>
              <span className="cantidad">{l.cantidad}</span>
              <Boton variante="redondo" aria-label={`Sumar uno de ${l.nombre}`}>
                <Icono nombre="mas" />
              </Boton>
            </div>
          </li>
        ))}
      </ul>

      <div className="cobro">
        <div className="medios" role="group" aria-label="Medio de pago">
          {MEDIOS_DE_PAGO.map((m, i) => (
            <button key={m} type="button" aria-pressed={i === 0}>
              {m}
            </button>
          ))}
        </div>
        <dl className="totales">
          <div>
            <dt>Total de la venta</dt>
            <dd>{formatearDinero(TOTALES.venta)}</dd>
          </div>
          <div>
            <dt>Redondeo a favor del cliente</dt>
            <dd>{formatearDinero(TOTALES.redondeo)}</dd>
          </div>
          <div>
            <dt>Comprobante</dt>
            <dd>Boleta electrónica</dd>
          </div>
          <div className="totales__cobrar">
            <dt>A cobrar</dt>
            <dd>{formatearDinero(TOTALES.aCobrar)}</dd>
          </div>
        </dl>
        <Boton variante="principal">
          <Icono nombre="vender" />
          Cobrar e imprimir
        </Boton>
      </div>
    </aside>
  );
}

export function App() {
  return (
    <div className="caja">
      <MenuLateral opciones={MENU} activa="vender" />
      <Catalogo />
      <VentaActual />
    </div>
  );
}
