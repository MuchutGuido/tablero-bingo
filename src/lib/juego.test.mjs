import test from "node:test";
import assert from "node:assert/strict";
import {
  ESTADO_INICIAL,
  agregarNumero,
  crearBingo,
  editarBingo,
  eliminarUltimo,
  formatearFecha,
  formatearNumero,
  limpiarPartida,
  normalizarEstado,
  nuevaPartida,
  parsearEntrada,
  terminarBingo,
  textoCantidadNumeros,
  validarDatosBingo,
} from "./juego.mjs";

const T0 = 1_700_000_000_000;

/** Bingo en curso con los números dados en la partida actual (el más reciente primero). */
function bingoCon(historial = [], extra = {}) {
  const r = crearBingo({ nombre: "Bingo Club", fecha: "2026-12-10" }, T0);
  assert.equal(r.ok, true);
  return { ...r.estado, historial, ...extra };
}

// --- Crear y editar el bingo ------------------------------------------------------------

test("crearBingo empieza en la partida #1 sin partidas jugadas", () => {
  const r = crearBingo({ nombre: "  Bingo   Aniversario  ", fecha: "2026-12-10" }, T0);
  assert.equal(r.ok, true);
  assert.deepEqual(r.estado, {
    nombre: "Bingo Aniversario",
    fecha: "2026-12-10",
    terminado: false,
    partidaId: 1,
    historial: [],
    inicioPartida: T0,
    partidasJugadas: [],
  });
});

test("validarDatosBingo exige nombre y valida la fecha (opcional)", () => {
  assert.equal(validarDatosBingo({ nombre: "   " }).ok, false);
  assert.equal(validarDatosBingo({ nombre: "x".repeat(81) }).ok, false);
  assert.equal(validarDatosBingo({ nombre: "Bingo", fecha: "2026-02-30" }).ok, false);
  assert.equal(validarDatosBingo({ nombre: "Bingo", fecha: "10/12/2026" }).ok, false);
  assert.deepEqual(validarDatosBingo({ nombre: "Bingo", fecha: "" }), {
    ok: true,
    nombre: "Bingo",
    fecha: null,
  });
});

test("editarBingo cambia nombre y fecha sin tocar las partidas", () => {
  const estado = bingoCon([7, 3], { partidaId: 2 });
  const r = editarBingo(estado, { nombre: "Bingo Escuela 12", fecha: null });
  assert.equal(r.ok, true);
  assert.equal(r.estado.nombre, "Bingo Escuela 12");
  assert.equal(r.estado.fecha, null);
  assert.deepEqual(r.estado.historial, [7, 3]);
  assert.equal(r.estado.partidaId, 2);
});

// --- Números ----------------------------------------------------------------------------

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
  const r = agregarNumero(bingoCon([3]), 8);
  assert.equal(r.ok, true);
  assert.deepEqual(r.estado.historial, [8, 3]);
});

test("agregarNumero rechaza repetidos, fuera de rango y sin bingo en curso", () => {
  const estado = bingoCon([8]);
  assert.equal(agregarNumero(estado, 8).ok, false);
  assert.equal(agregarNumero(estado, 100).ok, false);
  assert.equal(agregarNumero(estado, 2.5).ok, false);
  assert.equal(agregarNumero(ESTADO_INICIAL, 5).ok, false);
  assert.equal(agregarNumero({ ...estado, terminado: true }, 5).ok, false);
});

test("eliminarUltimo saca el más reciente", () => {
  const r = eliminarUltimo(bingoCon([8, 3]));
  assert.equal(r.ok, true);
  assert.equal(r.eliminado, 8);
  assert.deepEqual(r.estado.historial, [3]);
  assert.equal(eliminarUltimo(bingoCon()).ok, false);
});

test("limpiarPartida borra los números y mantiene la partida", () => {
  const estado = limpiarPartida(bingoCon([1, 2], { partidaId: 4 }));
  assert.deepEqual(estado.historial, []);
  assert.equal(estado.partidaId, 4);
});

// --- Partidas y fin del bingo -------------------------------------------------------------

test("nuevaPartida guarda la partida actual y pasa a la siguiente", () => {
  const r = nuevaPartida(bingoCon([42, 5]), T0 + 60_000);
  assert.equal(r.ok, true);
  assert.equal(r.estado.partidaId, 2);
  assert.deepEqual(r.estado.historial, []);
  assert.equal(r.estado.inicioPartida, T0 + 60_000);
  assert.deepEqual(r.estado.partidasJugadas, [
    { numero: 1, historial: [42, 5], inicio: T0, fin: T0 + 60_000 },
  ]);
});

test("nuevaPartida no avanza si la partida actual no tiene números", () => {
  assert.equal(nuevaPartida(bingoCon([])).ok, false);
  assert.equal(nuevaPartida(ESTADO_INICIAL).ok, false);
});

test("terminarBingo guarda la partida en curso si tiene números", () => {
  const conNumeros = terminarBingo(bingoCon([9]), T0 + 1000);
  assert.equal(conNumeros.ok, true);
  assert.equal(conNumeros.estado.terminado, true);
  assert.deepEqual(conNumeros.estado.historial, []);
  assert.deepEqual(conNumeros.estado.partidasJugadas.map((p) => p.numero), [1]);

  const sinNumeros = terminarBingo(bingoCon([]), T0 + 1000);
  assert.equal(sinNumeros.ok, true);
  assert.deepEqual(sinNumeros.estado.partidasJugadas, []);

  assert.equal(terminarBingo(conNumeros.estado).ok, false);
});

test("flujo completo: tres partidas y terminar", () => {
  let estado = bingoCon();
  for (const numeros of [[1, 2], [3], [4, 5, 6]]) {
    for (const n of numeros) estado = /** @type {any} */ (agregarNumero(estado, n)).estado;
    estado = numeros.length === 3
      ? /** @type {any} */ (terminarBingo(estado)).estado
      : /** @type {any} */ (nuevaPartida(estado)).estado;
  }
  assert.equal(estado.terminado, true);
  assert.deepEqual(
    estado.partidasJugadas.map((p) => [p.numero, p.historial]),
    [[1, [2, 1]], [2, [3]], [3, [6, 5, 4]]],
  );
});

test("todo estado producido por las operaciones sobrevive a normalizarEstado sin cambios", () => {
  // guardarEstado normaliza antes de persistir: si la normalización descartara algo
  // válido, se perdería en silencio (pasó con la última partida al terminar el bingo).
  const pasos = [];
  let estado = bingoCon([4, 2]);
  pasos.push(estado);
  estado = /** @type {any} */ (nuevaPartida(estado, T0 + 1)).estado;
  pasos.push(estado);
  estado = /** @type {any} */ (agregarNumero(estado, 9)).estado;
  pasos.push(estado);
  estado = /** @type {any} */ (terminarBingo(estado, T0 + 2)).estado;
  pasos.push(estado);

  for (const paso of pasos) {
    assert.deepEqual(normalizarEstado(JSON.parse(JSON.stringify(paso))), paso);
  }
  assert.deepEqual(estado.partidasJugadas.map((p) => p.numero), [1, 2]);
});

// --- Normalización y migración ------------------------------------------------------------

test("normalizarEstado descarta datos inválidos y duplicados", () => {
  const estado = normalizarEstado({
    nombre: " Bingo ",
    fecha: "fecha-rota",
    partidaId: 3,
    historial: [5, "7", 5, 120, 1.5, null, 0],
    partidasJugadas: [
      { numero: 1, historial: [1, 1, 2], inicio: "x", fin: T0 },
      { numero: 9, historial: [3] }, // número de partida imposible (>= actual)
      "basura",
    ],
  });
  assert.deepEqual(estado, {
    nombre: "Bingo",
    fecha: null,
    terminado: false,
    partidaId: 3,
    historial: [5, 0],
    inicioPartida: null,
    partidasJugadas: [{ numero: 1, historial: [1, 2], inicio: null, fin: T0 }],
  });
  assert.equal(normalizarEstado(null), ESTADO_INICIAL);
  assert.equal(normalizarEstado("basura"), ESTADO_INICIAL);
  assert.equal(normalizarEstado({ nombre: "  " }), ESTADO_INICIAL);
});

test("normalizarEstado migra una partida en curso del formato anterior", () => {
  // Formato de la versión 0.1.x (antes de los bingos con nombre).
  const anterior = normalizarEstado({
    partidaId: 7,
    numerosCantados: [1, 2, 3],
    historialLista: [3, 2, 1],
    ultimoNumero: 3,
  });
  assert.equal(anterior.nombre, "Bingo");
  assert.equal(anterior.partidaId, 7);
  assert.deepEqual(anterior.historial, [3, 2, 1]);
  assert.deepEqual(anterior.partidasJugadas, []);

  // Formato intermedio ({ partidaId, historial }).
  assert.deepEqual(normalizarEstado({ partidaId: 2, historial: [4] }).historial, [4]);
});

test("normalizarEstado: el formato anterior vacío vuelve a la pantalla de inicio", () => {
  assert.equal(normalizarEstado({ partidaId: 1, historial: [] }), ESTADO_INICIAL);
});

// --- Formato ------------------------------------------------------------------------------

test("formatos de número, fecha y cantidad", () => {
  assert.equal(formatearNumero(5), "05");
  assert.equal(formatearNumero(42), "42");
  assert.equal(formatearFecha("2026-12-10"), "10/12/2026");
  assert.equal(formatearFecha(null), "");
  assert.equal(textoCantidadNumeros(1), "1 número");
  assert.equal(textoCantidadNumeros(3), "3 números");
});
