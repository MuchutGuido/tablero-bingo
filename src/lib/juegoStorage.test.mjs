import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  STORAGE_KEY,
  guardarEstado,
  obtenerEstado,
  recargarEstado,
  suscribir,
} from "./juegoStorage.mjs";

function createStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  };
}

function usarStorage(storage) {
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
  recargarEstado();
}

beforeEach(() => usarStorage(createStorage()));

test("carga el estado guardado, incluido el formato anterior", () => {
  usarStorage(
    createStorage({
      [STORAGE_KEY]: JSON.stringify({
        partidaId: 7,
        numerosCantados: [1, 2, 3],
        historialLista: [3, 2, 1],
        ultimoNumero: 3,
      }),
    }),
  );

  assert.deepEqual(obtenerEstado(), { partidaId: 7, historial: [3, 2, 1] });
});

test("devuelve el estado inicial si lo guardado está corrupto", () => {
  usarStorage(createStorage({ [STORAGE_KEY]: "{no es json" }));
  assert.deepEqual(obtenerEstado(), { partidaId: 1, historial: [] });
});

test("obtenerEstado devuelve la misma referencia mientras no haya cambios", () => {
  assert.equal(obtenerEstado(), obtenerEstado());
});

test("guardarEstado persiste y notifica a los suscriptores", () => {
  const storage = createStorage();
  usarStorage(storage);
  let llamadas = 0;
  const desuscribir = suscribir(() => llamadas++);

  guardarEstado({ partidaId: 4, historial: [20, 10] });

  assert.equal(llamadas, 1);
  assert.deepEqual(obtenerEstado(), { partidaId: 4, historial: [20, 10] });
  assert.equal(
    storage.getItem(STORAGE_KEY),
    JSON.stringify({ partidaId: 4, historial: [20, 10] }),
  );

  desuscribir();
  guardarEstado({ partidaId: 5, historial: [] });
  assert.equal(llamadas, 1);
});

test("si localStorage falla al escribir, el estado igual se actualiza en memoria", () => {
  usarStorage({
    getItem: () => null,
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
  });

  guardarEstado({ partidaId: 2, historial: [9] });
  assert.deepEqual(obtenerEstado(), { partidaId: 2, historial: [9] });
});
