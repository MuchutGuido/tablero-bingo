// Lógica pura del juego: sin React ni almacenamiento, para poder testearla con node:test.
//
// Un "bingo" es el evento de una institución (por ejemplo "Bingo Aniversario Club X") y
// tiene varias partidas numeradas desde la #1. Las partidas terminadas se guardan en
// `partidasJugadas` para poder verificar reclamos ("¿salió el 23 en la segunda?").
//
// Fases: sin bingo (nombre === null) -> jugando -> terminado (muestra el resumen).

/**
 * @typedef {{ numero: number, historial: number[], inicio: number | null, fin: number | null }} Partida
 * @typedef {{
 *   nombre: string | null,
 *   fecha: string | null,
 *   terminado: boolean,
 *   partidaId: number,
 *   historial: readonly number[],
 *   inicioPartida: number | null,
 *   partidasJugadas: readonly Partida[],
 * }} EstadoJuego
 * @typedef {{ ok: false, error: string }} Fallo
 */

export const NUMERO_MIN = 0;
export const NUMERO_MAX = 99;
export const NOMBRE_MAX = 80;

/** @type {EstadoJuego} */
export const ESTADO_INICIAL = Object.freeze({
  nombre: null,
  fecha: null,
  terminado: false,
  partidaId: 1,
  historial: Object.freeze([]),
  inicioPartida: null,
  partidasJugadas: Object.freeze([]),
});

const NOMBRE_POR_DEFECTO_MIGRACION = "Bingo";

function esNumeroValido(valor) {
  return Number.isInteger(valor) && valor >= NUMERO_MIN && valor <= NUMERO_MAX;
}

function esEnteroPositivo(valor) {
  return Number.isInteger(valor) && valor > 0;
}

function esFechaValida(valor) {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const [anio, mes, dia] = valor.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
}

function marcaDeTiempo(valor) {
  return Number.isFinite(valor) && valor > 0 ? valor : null;
}

/** Números válidos, sin repetidos, respetando el orden. */
function limpiarHistorial(origen) {
  if (!Array.isArray(origen)) return [];
  const vistos = new Set();
  const historial = [];
  for (const numero of origen) {
    if (esNumeroValido(numero) && !vistos.has(numero)) {
      vistos.add(numero);
      historial.push(numero);
    }
  }
  return historial;
}

function normalizarPartida(datos) {
  if (!datos || typeof datos !== "object" || !esEnteroPositivo(datos.numero)) return null;
  return {
    numero: datos.numero,
    historial: limpiarHistorial(datos.historial),
    inicio: marcaDeTiempo(datos.inicio),
    fin: marcaDeTiempo(datos.fin),
  };
}

/**
 * Convierte cualquier valor (por ejemplo, lo leído de localStorage) en un estado válido.
 * Migra el formato anterior, que no tenía nombre de bingo: si había una partida en curso
 * se conserva dentro de un bingo llamado "Bingo"; si estaba vacía, se empieza de cero.
 * @param {any} datos
 * @returns {EstadoJuego}
 */
export function normalizarEstado(datos) {
  if (!datos || typeof datos !== "object") return ESTADO_INICIAL;

  const historial = limpiarHistorial(
    Array.isArray(datos.historial) ? datos.historial : datos.historialLista,
  );
  const partidaId = esEnteroPositivo(datos.partidaId) ? datos.partidaId : 1;

  const esFormatoAnterior = !("nombre" in datos);
  if (esFormatoAnterior) {
    if (historial.length === 0 && partidaId === 1) return ESTADO_INICIAL;
    return {
      ...ESTADO_INICIAL,
      nombre: NOMBRE_POR_DEFECTO_MIGRACION,
      partidaId,
      historial,
      partidasJugadas: [],
    };
  }

  const nombre =
    typeof datos.nombre === "string" && datos.nombre.trim()
      ? datos.nombre.trim().slice(0, NOMBRE_MAX)
      : null;
  if (nombre === null) return ESTADO_INICIAL;

  const terminado = datos.terminado === true;
  // Mientras se juega, las partidas guardadas son las anteriores a la actual. Al terminar,
  // la última partida se guarda sin avanzar el número, así que puede ser igual a partidaId.
  const ultimaPartidaGuardable = terminado ? partidaId : partidaId - 1;
  const partidasJugadas = Array.isArray(datos.partidasJugadas)
    ? datos.partidasJugadas
        .map(normalizarPartida)
        .filter((p) => p !== null && p.numero <= ultimaPartidaGuardable)
    : [];

  return {
    nombre,
    fecha: esFechaValida(datos.fecha) ? datos.fecha : null,
    terminado,
    partidaId,
    historial,
    inicioPartida: marcaDeTiempo(datos.inicioPartida),
    partidasJugadas,
  };
}

/**
 * Valida el nombre (obligatorio) y la fecha (opcional, "AAAA-MM-DD") del bingo.
 * @param {{ nombre?: string, fecha?: string | null }} datos
 * @returns {Fallo | { ok: true, nombre: string, fecha: string | null }}
 */
export function validarDatosBingo({ nombre, fecha }) {
  const nombreLimpio = String(nombre ?? "").trim().replace(/\s+/g, " ");
  if (!nombreLimpio) {
    return { ok: false, error: "Escribí un nombre para el bingo." };
  }
  if (nombreLimpio.length > NOMBRE_MAX) {
    return { ok: false, error: `El nombre puede tener hasta ${NOMBRE_MAX} caracteres.` };
  }
  const fechaLimpia = fecha ? String(fecha).trim() : "";
  if (fechaLimpia && !esFechaValida(fechaLimpia)) {
    return { ok: false, error: "La fecha no es válida." };
  }
  return { ok: true, nombre: nombreLimpio, fecha: fechaLimpia || null };
}

/**
 * Empieza un bingo nuevo en la partida #1.
 * @param {{ nombre?: string, fecha?: string | null }} datos
 * @param {number} [ahora]
 * @returns {Fallo | { ok: true, estado: EstadoJuego }}
 */
export function crearBingo(datos, ahora = Date.now()) {
  const validacion = validarDatosBingo(datos);
  if (!validacion.ok) return validacion;
  return {
    ok: true,
    estado: {
      ...ESTADO_INICIAL,
      nombre: validacion.nombre,
      fecha: validacion.fecha,
      inicioPartida: ahora,
      partidasJugadas: [],
    },
  };
}

/**
 * Cambia el nombre o la fecha sin tocar las partidas.
 * @param {EstadoJuego} estado
 * @param {{ nombre?: string, fecha?: string | null }} datos
 * @returns {Fallo | { ok: true, estado: EstadoJuego }}
 */
export function editarBingo(estado, datos) {
  const validacion = validarDatosBingo(datos);
  if (!validacion.ok) return validacion;
  return { ok: true, estado: { ...estado, nombre: validacion.nombre, fecha: validacion.fecha } };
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

/** @param {EstadoJuego} estado */
export function hayBingoEnCurso(estado) {
  return estado.nombre !== null && !estado.terminado;
}

/**
 * @param {EstadoJuego} estado
 * @param {number} numero
 * @returns {Fallo | { ok: true, estado: EstadoJuego }}
 */
export function agregarNumero(estado, numero) {
  if (!hayBingoEnCurso(estado)) {
    return { ok: false, error: "No hay un bingo en curso." };
  }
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
 * Borra los números de la partida actual (por ejemplo, si se cargaron por error).
 * @param {EstadoJuego} estado
 * @returns {EstadoJuego}
 */
export function limpiarPartida(estado) {
  return { ...estado, historial: [] };
}

/** @param {EstadoJuego} estado @param {number} ahora @returns {Partida} */
function cerrarPartidaActual(estado, ahora) {
  return {
    numero: estado.partidaId,
    historial: [...estado.historial],
    inicio: estado.inicioPartida,
    fin: ahora,
  };
}

/**
 * Guarda la partida actual en el historial del bingo y pasa a la siguiente.
 * Una partida sin números no se guarda: no tiene sentido pasar de largo.
 * @param {EstadoJuego} estado
 * @param {number} [ahora]
 * @returns {Fallo | { ok: true, estado: EstadoJuego }}
 */
export function nuevaPartida(estado, ahora = Date.now()) {
  if (!hayBingoEnCurso(estado)) {
    return { ok: false, error: "No hay un bingo en curso." };
  }
  if (estado.historial.length === 0) {
    return { ok: false, error: "La partida actual todavía no tiene números." };
  }
  return {
    ok: true,
    estado: {
      ...estado,
      partidaId: estado.partidaId + 1,
      historial: [],
      inicioPartida: ahora,
      partidasJugadas: [...estado.partidasJugadas, cerrarPartidaActual(estado, ahora)],
    },
  };
}

/**
 * Cierra el bingo: guarda la partida en curso (si tiene números) y pasa al resumen.
 * @param {EstadoJuego} estado
 * @param {number} [ahora]
 * @returns {Fallo | { ok: true, estado: EstadoJuego }}
 */
export function terminarBingo(estado, ahora = Date.now()) {
  if (!hayBingoEnCurso(estado)) {
    return { ok: false, error: "No hay un bingo en curso." };
  }
  const partidasJugadas =
    estado.historial.length > 0
      ? [...estado.partidasJugadas, cerrarPartidaActual(estado, ahora)]
      : [...estado.partidasJugadas];
  return {
    ok: true,
    estado: {
      ...estado,
      terminado: true,
      historial: [],
      inicioPartida: null,
      partidasJugadas,
    },
  };
}

/** @param {number} numero */
export function formatearNumero(numero) {
  return String(numero).padStart(2, "0");
}

/**
 * "2026-12-10" -> "10/12/2026" (sin pasar por Date, para no correr el día por la zona horaria).
 * @param {string | null} fecha
 */
export function formatearFecha(fecha) {
  if (!fecha || !esFechaValida(fecha)) return "";
  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
}

/**
 * Marca de tiempo -> "21:05" en la hora local.
 * @param {number | null} marca
 */
export function formatearHora(marca) {
  if (!marca) return "";
  const fecha = new Date(marca);
  return `${String(fecha.getHours()).padStart(2, "0")}:${String(fecha.getMinutes()).padStart(2, "0")}`;
}

/** @param {number} cantidad */
export function textoCantidadNumeros(cantidad) {
  return `${cantidad} ${cantidad === 1 ? "número" : "números"}`;
}
