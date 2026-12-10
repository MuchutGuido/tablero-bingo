import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { setTimeout as esperar } from "node:timers/promises";
import { anunciarVisor, cerrarVisores, hayVisorAbierto, suscribirVisores, ESPERA_CIERRE_MS } from "./canalVisor.mjs";

// BroadcastChannel entrega los mensajes de forma asíncrona.
const entregar = () => esperar(30);

/** Limpieza de cada test: suscripciones del operador y visores abiertos. */
let pendientes = [];
afterEach(() => {
  for (const cerrar of pendientes.reverse()) cerrar();
  pendientes = [];
});

function operador() {
  let cambios = 0;
  pendientes.push(suscribirVisores(() => cambios++));
  return { cambios: () => cambios };
}

function visor(opciones = { cerrarVentana: () => false }) {
  const dejar = anunciarVisor({ ventana: undefined, ...opciones });
  pendientes.push(dejar);
  return dejar;
}

test("sin visores, el operador ve el visor cerrado", async () => {
  operador();
  await entregar();
  assert.equal(hayVisorAbierto(), false);
});

test("el operador se entera cuando un visor se abre y cuando se cierra", async () => {
  const op = operador();
  const dejar = visor();
  await entregar();
  assert.equal(hayVisorAbierto(), true);
  assert.ok(op.cambios() > 0);

  dejar();
  pendientes = pendientes.filter((p) => p !== dejar);
  await entregar();
  assert.equal(hayVisorAbierto(), false);
});

test("un operador que se conecta después (recarga) encuentra el visor ya abierto", async () => {
  visor();
  await entregar();
  operador();
  await entregar();
  assert.equal(hayVisorAbierto(), true);
});

test("con dos visores, sigue abierto hasta que se cierran los dos", async () => {
  operador();
  const a = visor();
  visor();
  await entregar();
  a();
  pendientes = pendientes.filter((p) => p !== a);
  await entregar();
  assert.equal(hayVisorAbierto(), true);
});

test("cerrarVisores pide a cada visor que cierre su ventana", async () => {
  operador();
  let cierres = 0;
  visor({ cerrarVentana: () => (cierres++, false) });
  visor({ cerrarVentana: () => (cierres++, false) });
  await entregar();
  // Los visores de prueba no se cierran de verdad: avisan que no pudieron.
  const cerrado = await cerrarVisores();
  assert.equal(cierres, 2);
  assert.equal(cerrado, false);
});

test("cerrarVisores resuelve true si el visor se cerró de verdad", async () => {
  operador();
  /** @type {() => void} */
  let dejar = () => {};
  dejar = visor({ cerrarVentana: () => (dejar(), true) });
  await entregar();
  const inicio = Date.now();
  assert.equal(await cerrarVisores(), true);
  assert.ok(Date.now() - inicio >= ESPERA_CIERRE_MS - 50);
  await entregar();
  assert.equal(hayVisorAbierto(), false);
});
