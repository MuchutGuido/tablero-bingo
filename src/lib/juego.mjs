// Lógica pura del juego: sin React ni almacenamiento, para poder testearla con node:test.
// El estado tiene una sola fuente de verdad: `historial` (el más reciente primero).
// Los números marcados y el último número se derivan de él.

/**
 * @typedef {{ partidaId: number, historial: readonly number[] }} EstadoJuego
 * @typedef {{ ok: false, error: string }} Fallo
 */

export const NUMERO_MIN = 0;
export const NUMERO_MAX = 99;

/** @type {EstadoJuego} */
export const ESTADO_INICIAL = Object.freeze({
  partidaId: 1,
  historial: Object.freeze([]),
});

function esNumeroValido(valor) {
  return Number.isInteger(valor) && valor >= NUMERO_MIN && valor <= NUMERO_MAX;
}

/**
 * Convierte cualquier valor (por ejemplo, lo leído de localStorage) en un estado válido.
 * Acepta también el formato anterior (`historialLista`) para no perder partidas en curso.
 * @param {any} datos
 * @returns {EstadoJuego}
 */
export function normalizarEstado(datos) {
  if (!datos || typeof datos !== "object") return ESTADO_INICIAL;

  const partidaId =
    Number.isInteger(datos.partidaId) && datos.partidaId > 0
      ? datos.partidaId
      : ESTADO_INICIAL.partidaId;

  const origen = Array.isArray(datos.historial)
    ? datos.historial
    : Array.isArray(datos.historialLista)
      ? datos.historialLista
      : [];

  const vistos = new Set();
  const historial = [];
  for (const numero of origen) {
    if (esNumeroValido(numero) && !vistos.has(numero)) {
      vistos.add(numero);
      historial.push(numero);
    }
  }

  return { partidaId, historial };
}

/**
 * Valida el texto ingresado por el operador: uno o dos dígitos, de 00 a 99.
 * @param {string} texto
 * @returns {Fallo | { ok: true, numero: number }}
 */
export function parsearEntrada(texto) {
  const limpio = String(texto ?? "").trim();
  if (!/^\d{1,2}$/.test(limpio)) {
    return { ok: false, error: "Número inválido. Debe estar entre 00 y 99." };
  }
  return { ok: true, numero: Number(limpio) };
}

/**
 * @param {EstadoJuego} estado
 * @param {number} numero
 * @returns {Fallo | { ok: true, estado: EstadoJuego }}
 */
export function agregarNumero(estado, numero) {
  if (!esNumeroValido(numero)) {
    return { ok: false, error: "Número inválido. Debe estar entre 00 y 99." };
  }
  if (estado.historial.includes(numero)) {
    return { ok: false, error: "Ese número ya salió en esta partida." };
  }
  return {
    ok: true,
    estado: { ...estado, historial: [numero, ...estado.historial] },
  };
}

/**
 * @param {EstadoJuego} estado
 * @returns {Fallo | { ok: true, eliminado: number, estado: EstadoJuego }}
 */
export function eliminarUltimo(estado) {
  if (estado.historial.length === 0) {
    return { ok: false, error: "No hay números para eliminar." };
  }
  const [eliminado, ...resto] = estado.historial;
  return { ok: true, eliminado, estado: { ...estado, historial: resto } };
}

/**
 * @param {EstadoJuego} estado
 * @returns {EstadoJuego}
 */
export function limpiarPartida(estado) {
  return { ...estado, historial: [] };
}

/**
 * @param {EstadoJuego} estado
 * @returns {EstadoJuego}
 */
export function nuevaPartida(estado) {
  return { partidaId: estado.partidaId + 1, historial: [] };
}

/** @param {number} numero */
export function formatearNumero(numero) {
  return String(numero).padStart(2, "0");
}
