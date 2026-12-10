// Store externo del juego, pensado para usarse con React.useSyncExternalStore.
// Mantiene el estado en memoria (referencia estable entre renders) y lo persiste en localStorage.
import { ESTADO_INICIAL, normalizarEstado } from "./juego.mjs";

export const STORAGE_KEY = "bingo-game-state";

/** @typedef {import("./juego.mjs").EstadoJuego} EstadoJuego */

/** @type {Set<() => void>} */
const suscriptores = new Set();
/** @type {EstadoJuego | null} */
let estadoActual = null;

function getStorage() {
  try {
    if (typeof globalThis.localStorage !== "undefined") {
      return globalThis.localStorage;
    }
  } catch {
    // Algunos navegadores lanzan al acceder a localStorage (modo privado, permisos).
  }
  return null;
}

function leerDeStorage() {
  const storage = getStorage();
  if (!storage) return ESTADO_INICIAL;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return raw ? normalizarEstado(JSON.parse(raw)) : ESTADO_INICIAL;
  } catch {
    return ESTADO_INICIAL;
  }
}

function notificar() {
  for (const callback of suscriptores) callback();
}

/**
 * Estado actual (misma referencia mientras no cambie).
 * @returns {EstadoJuego}
 */
export function obtenerEstado() {
  if (estadoActual === null) estadoActual = leerDeStorage();
  return estadoActual;
}

/**
 * Estado usado al prerenderizar y durante la hidratación: `null` = "todavía no se leyó".
 * Así no se muestra un instante la pantalla de inicio antes de cargar el bingo guardado.
 * @returns {EstadoJuego | null}
 */
export function obtenerEstadoServidor() {
  return null;
}

/**
 * Reemplaza el estado, lo persiste y avisa a los suscriptores.
 * @param {EstadoJuego} nuevoEstado
 */
export function guardarEstado(nuevoEstado) {
  estadoActual = normalizarEstado(nuevoEstado);
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(estadoActual));
    } catch {
      // Sin espacio o sin permisos: el juego sigue funcionando en memoria.
    }
  }
  notificar();
}

/** Descarta la copia en memoria y vuelve a leer desde localStorage. */
export function recargarEstado() {
  estadoActual = leerDeStorage();
  notificar();
}

/** @param {StorageEvent} evento */
function alCambiarOtraPestana(evento) {
  if (evento.key === STORAGE_KEY || evento.key === null) recargarEstado();
}

/** @param {() => void} callback */
export function suscribir(callback) {
  suscriptores.add(callback);
  if (suscriptores.size === 1 && typeof window !== "undefined") {
    window.addEventListener("storage", alCambiarOtraPestana);
  }
  return () => {
    suscriptores.delete(callback);
    if (suscriptores.size === 0 && typeof window !== "undefined") {
      window.removeEventListener("storage", alCambiarOtraPestana);
    }
  };
}
