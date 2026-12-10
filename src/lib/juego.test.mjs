import test from "node:test";
import assert from "node:assert/strict";
import {
  ESTADO_INICIAL,
  agregarNumero,
  eliminarUltimo,
  formatearNumero,
  limpiarPartida,
  normalizarEstado,
  nuevaPartida,
  parsearEntrada,
} from "./juego.mjs";

test("parsearEntrada acepta uno o dos dígitos", () => {
  assert.deepEqual(parsearEntrada("0"), { ok: true, numero: 0 });
  assert.deepEqual(parsearEntrada("07"), { ok: true, numero: 7 });
  assert.deepEqual(parsearEntrada(" 99 "), { ok: true, numero: 99 });
});

test("parsearEntrada rechaza decimales, negativos, notación científica y fuera de rango", () => {
  for (const texto of ["", "5.5", "-1", "-0", "1e1", "100", "abc", "1 2"]) {
    assert.equal(parsearEntrada(texto).ok, false, `debería rechazar "${texto}"`);
  }
});

test("agregarNumero pone el número al principio del historial", () => {
  const r = agregarNumero({ partidaId: 1, historial: [3] }, 8);
  assert.equal(r.ok, true);
  assert.deepEqual(r.estado.historial, [8, 3]);
});

test("agregarNumero rechaza repetidos y fuera de rango", () => {
  const estado = { partidaId: 1, historial: [8] };
  assert.equal(agregarNumero(estado, 8).ok, false);
  assert.equal(agregarNumero(estado, 100).ok, false);
  assert.equal(agregarNumero(estado, 2.5).ok, false);
});

test("eliminarUltimo saca el más reciente", () => {
  const r = eliminarUltimo({ partidaId: 1, historial: [8, 3] });
  assert.equal(r.ok, true);
  assert.equal(r.eliminado, 8);
  assert.deepEqual(r.estado.historial, [3]);
  assert.equal(eliminarUltimo(ESTADO_INICIAL).ok, false);
});

test("limpiarPartida mantiene el número de partida; nuevaPartida lo incrementa", () => {
  const estado = { partidaId: 4, historial: [1, 2] };
  assert.deepEqual(limpiarPartida(estado), { partidaId: 4, historial: [] });
  assert.deepEqual(nuevaPartida(estado), { partidaId: 5, historial: [] });
});

test("normalizarEstado descarta datos inválidos y duplicados", () => {
  assert.deepEqual(
    normalizarEstado({ partidaId: -3, historial: [5, "7", 5, 120, 1.5, null, 0] }),
    { partidaId: 1, historial: [5, 0] },
  );
  assert.equal(normalizarEstado(null), ESTADO_INICIAL);
  assert.equal(normalizarEstado("basura"), ESTADO_INICIAL);
});

test("normalizarEstado migra el formato anterior (historialLista)", () => {
  assert.deepEqual(
    normalizarEstado({
      partidaId: 7,
      numerosCantados: [1, 2, 3],
      historialLista: [3, 2, 1],
      ultimoNumero: 3,
    }),
    { partidaId: 7, historial: [3, 2, 1] },
  );
});

test("formatearNumero rellena con cero", () => {
  assert.equal(formatearNumero(5), "05");
  assert.equal(formatearNumero(42), "42");
});
