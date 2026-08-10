import test from "node:test";
import assert from "node:assert/strict";
import { loadPersistedGameState, persistGameState } from "./juegoStorage.mjs";

function createStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, value);
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

test("carga el estado guardado desde localStorage", () => {
  const storage = createStorage({
    "bingo-game-state": JSON.stringify({
      partidaId: 7,
      numerosCantados: [1, 2, 3],
      historialLista: [3, 2, 1],
      ultimoNumero: 3,
    }),
  });

  globalThis.localStorage = storage;

  const state = loadPersistedGameState();

  assert.equal(state.partidaId, 7);
  assert.deepEqual(state.numerosCantados, [1, 2, 3]);
  assert.deepEqual(state.historialLista, [3, 2, 1]);
  assert.equal(state.ultimoNumero, 3);
});

test("guarda el estado actual en localStorage", () => {
  const storage = createStorage();
  globalThis.localStorage = storage;

  persistGameState({
    partidaId: 4,
    numerosCantados: [10, 20],
    historialLista: [20, 10],
    ultimoNumero: 20,
  });

  assert.equal(
    storage.getItem("bingo-game-state"),
    JSON.stringify({
      partidaId: 4,
      numerosCantados: [10, 20],
      historialLista: [20, 10],
      ultimoNumero: 20,
    }),
  );
});
