import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { ESTADO_INICIAL } from "./juego.mjs";
import {
  STORAGE_KEY,
  guardarEstado,
  obtenerEstado,
  obtenerEstadoServidor,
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

const BINGO = {
  nombre: "Bingo Club",
  fecha: null,
  terminado: false,
  partidaId: 4,
  historial: [20, 10],
  inicioPartida: null,
  partidasJugadas: [],
};

test("carga el estado guardado y migra el formato anterior", () => {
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

  const estado = obtenerEstado();
  assert.equal(estado.nombre, "Bingo");
  assert.equal(estado.partidaId, 7);
  assert.deepEqual(estado.historial, [3, 2, 1]);
});

test("sin nada guardado, o si está corrupto, devuelve el estado inicial (sin bingo)", () => {
  assert.equal(obtenerEstado(), ESTADO_INICIAL);
  usarStorage(createStorage({ [STORAGE_KEY]: "{no es json" }));
  assert.equal(obtenerEstado(), ESTADO_INICIAL);
});

test("obtenerEstado devuelve la misma referencia mientras no haya cambios", () => {
  assert.equal(obtenerEstado(), obtenerEstado());
});

test("durante la hidratación el estado es null (todavía no se leyó)", () => {
  assert.equal(obtenerEstadoServidor(), null);
});

test("guardarEstado persiste y notifica a los suscriptores", () => {
  const storage = createStorage();
  usarStorage(storage);
  let llamadas = 0;
  const desuscribir = suscribir(() => llamadas++);

  guardarEstado(BINGO);

  assert.equal(llamadas, 1);
  assert.deepEqual(obtenerEstado(), BINGO);
  assert.deepEqual(JSON.parse(storage.getItem(STORAGE_KEY)), BINGO);

  desuscribir();
  guardarEstado({ ...BINGO, partidaId: 5, historial: [] });
  assert.equal(llamadas, 1);
});

test("si localStorage falla al escribir, el estado igual se actualiza en memoria", () => {
  usarStorage({
    getItem: () => null,
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
  });

  guardarEstado(BINGO);
  assert.deepEqual(obtenerEstado(), BINGO);
});
