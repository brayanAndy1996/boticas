# ADR 0004 · Una sola web; el celular del piloto usa esa web, instalable

*Fecha: 2026-12-22 · Estado: propuesto (puerta 2) · **Requiere decisión del usuario** · Detalle: `03-arquitectura.md`, 2*

## Contexto

El usuario decidió que haya app móvil solo para el personal (D-02). En el piloto el celular sirve para el panel del propietario, recibir compras, contar, y temperatura, alertas y SRA del QF (S-05). Una sola persona mantiene todo. El plan previo proponía una app Android con Tauri.

## Opciones

1. App Android con Tauri 2: reutiliza pantallas y `nucleo`, y trabaja sin internet.
2. App Android con Capacitor: muy usada; Rust necesitaría un puente.
3. La misma web del panel, instalable en la pantalla de inicio, con conexión.

## Decisión

Opción 3 para el piloto. Una sola aplicación React sirve al panel de escritorio y al celular. La cámara lee códigos con el lector del navegador y, de respaldo, con la biblioteca `barcode-detector` 3.2. La web no ejecuta reglas ni guarda hechos: todo lo decide el servidor. No recibe recetas (S-04).

## Consecuencias

- A favor: desaparecen la cadena de Android (kits, firma, distribución), un segundo mecanismo de actualización y una tercera aplicación que probar. La web se actualiza sola.
- En contra: **sin internet no se recibe ni se cuenta con el celular**; esos días se hace en el puesto de caja. No está en una tienda de apps. Los avisos al celular dependen del navegador.
- Sin probar: el lector de códigos en los celulares de la botica.

## Cómo se revierte

Las pantallas ya existen, así que se envuelven en una app Android (Capacitor 9 o Tauri). Para trabajar sin internet se reutiliza `puesto-nucleo`. Costo estimado: una spec de nivel B, más la cadena de Android en CI.

**Señales para revertir:** el dueño pide contar sin internet con el celular (P-18); el lector falla en sus celulares; un cliente exige la app en la tienda.
