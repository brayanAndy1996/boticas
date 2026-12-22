/** Datos de ejemplo de la muestra de caja. Los importes van escritos, no calculados. */
import { centimos } from "@boticas/formato";
import type { OpcionMenu } from "@boticas/ui";
import alcohol from "./envases/alcohol.svg";
import cajaAmarilla from "./envases/caja-amarilla.svg";
import capsulas from "./envases/capsulas.svg";
import cajaCoral from "./envases/caja-coral.svg";
import cajaVerde from "./envases/caja-verde.svg";
import crema from "./envases/crema.svg";
import jarabe from "./envases/jarabe.svg";
import sobres from "./envases/sobres.svg";

export const MENU: readonly OpcionMenu[] = [
  { id: "vender", texto: "Vender", icono: "vender" },
  { id: "recetas", texto: "Recetas", icono: "recetas" },
  { id: "inventario", texto: "Inventario", icono: "inventario" },
  { id: "resumen", texto: "Resumen", icono: "resumen" },
  { id: "calidad", texto: "Calidad", icono: "calidad" },
];

export const CATEGORIAS = ["Todos", "Dolor y fiebre", "Gripe y tos", "Estómago", "Piel y cuidado", "Con receta"];

export const PRODUCTOS = [
  { nombre: "Paracetamol 500 mg", forma: "Tableta · genérico", precio: centimos(250), por: "blíster", dibujo: cajaVerde, receta: false },
  { nombre: "Ibuprofeno 400 mg", forma: "Tableta · genérico", precio: centimos(45), por: "unidad", dibujo: cajaCoral, receta: false },
  { nombre: "Ambroxol 30 mg/5 ml", forma: "Jarabe 120 ml", precio: centimos(884), por: "frasco", dibujo: jarabe, receta: false },
  { nombre: "Amoxicilina 500 mg", forma: "Cápsula · genérico", precio: centimos(60), por: "unidad", dibujo: capsulas, receta: true },
  { nombre: "Loratadina 10 mg", forma: "Tableta · genérico", precio: centimos(280), por: "blíster", dibujo: cajaAmarilla, receta: false },
  { nombre: "Sales de rehidratación", forma: "Sobre para 1 litro", precio: centimos(150), por: "sobre", dibujo: sobres, receta: false },
  { nombre: "Clotrimazol 1 %", forma: "Crema 20 g", precio: centimos(590), por: "tubo", dibujo: crema, receta: false },
  { nombre: "Alcohol 70°", forma: "Frasco 250 ml", precio: centimos(450), por: "frasco", dibujo: alcohol, receta: false },
];

const FRACCIONES = ["Caja", "Blíster", "Unidad"];

export const LINEAS = [
  { nombre: "Paracetamol 500 mg", lote: "Lote LA · vence 03/2027", importe: centimos(250), presentaciones: FRACCIONES, elegida: "Blíster", cantidad: 1 },
  { nombre: "Ibuprofeno 400 mg", lote: "Lote IB07 · vence 11/2027", importe: centimos(135), presentaciones: FRACCIONES, elegida: "Unidad", cantidad: 3 },
  { nombre: "Ambroxol 30 mg/5 ml", lote: "Lote AX118 · vence 02/2027", importe: centimos(884), presentaciones: ["Frasco"], elegida: "Frasco", cantidad: 1 },
];

export const MEDIOS_DE_PAGO = ["Efectivo", "Yape", "Plin", "Tarjeta"];

export const TOTALES = {
  venta: centimos(1269),
  redondeo: centimos(-9),
  aCobrar: centimos(1260),
};

export const EN_ESPERA = [
  { titulo: "Amoxicilina, 21 cápsulas", detalle: "Espera al farmacéutico · hace 3 min", importe: centimos(1260), qf: true },
  { titulo: "2 productos", detalle: "El cliente fue por dinero · hace 6 min", importe: centimos(1040), qf: false },
];
