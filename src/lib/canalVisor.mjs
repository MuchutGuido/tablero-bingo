// Comunicación entre el operador y las ventanas del visor (misma app, mismo navegador).
//
// El visor anuncia que está abierto al cargar y avisa al cerrarse. El operador pregunta al
// conectarse (por si se recargó con un visor ya abierto) y puede pedirle que se cierre.
// Mensajes:
//   visor -> operador: { tipo: "abierto", id } | { tipo: "cerrado", id } | { tipo: "no-se-pudo-cerrar", id }
//   operador -> visor: { tipo: "quien" } | { tipo: "cerrar" }

export const NOMBRE_CANAL = "bingo-visor";

/** Tiempo que espera el operador a que algún visor avise que no pudo cerrarse. */
export const ESPERA_CIERRE_MS = 500;

/** Cierra la ventana actual. `window.closed` pasa a true en el acto si el navegador lo permitió. */
function cerrarEstaVentana() {
  window.close();
  return window.closed;
}

const crearId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

// --- Lado del visor ------------------------------------------------------------------------

/**
 * Anuncia este visor en el canal y atiende los pedidos del operador.
 * @param {{ cerrarVentana?: () => boolean, ventana?: Pick<Window, "addEventListener" | "removeEventListener"> }} [opciones]
 *   `cerrarVentana` devuelve si la ventana se está cerrando.
 * @returns {() => void} Función para dejar de anunciarse (avisa que el visor se cerró).
 */
export function anunciarVisor({ cerrarVentana = cerrarEstaVentana, ventana = globalThis.window } = {}) {
  const canal = new BroadcastChannel(NOMBRE_CANAL);
  const id = crearId();

  const enviar = (tipo) => canal.postMessage({ tipo, id });

  canal.onmessage = ({ data }) => {
    if (data?.tipo === "quien") enviar("abierto");
    // El navegador solo deja cerrar ventanas abiertas por código, no una pestaña abierta a mano.
    if (data?.tipo === "cerrar" && !cerrarVentana()) enviar("no-se-pudo-cerrar");
  };

  const alOcultar = () => enviar("cerrado");
  // Al volver desde la caché de navegación (atrás/adelante) la página no se recarga.
  const alMostrar = (/** @type {PageTransitionEvent} */ evento) => evento.persisted && enviar("abierto");
  ventana?.addEventListener("pagehide", alOcultar);
  ventana?.addEventListener("pageshow", alMostrar);
  enviar("abierto");

  let activo = true;
  return () => {
    if (!activo) return;
    activo = false;
    ventana?.removeEventListener("pagehide", alOcultar);
    ventana?.removeEventListener("pageshow", alMostrar);
    enviar("cerrado");
    canal.close();
  };
}

// --- Lado del operador ---------------------------------------------------------------------

/** Ids de los visores abiertos ahora. */
const visores = new Set();
const oyentes = new Set();
/** @type {Set<() => void>} */
const esperandoCierre = new Set();
/** @type {BroadcastChannel | null} */
let canalOperador = null;

function notificar() {
  for (const oyente of oyentes) oyente();
}

function alRecibir({ data }) {
  if (data?.tipo === "abierto" && !visores.has(data.id)) {
    visores.add(data.id);
    notificar();
  } else if (data?.tipo === "cerrado" && visores.delete(data.id)) {
    notificar();
  } else if (data?.tipo === "no-se-pudo-cerrar") {
    for (const avisar of esperandoCierre) avisar();
  }
}

/** Suscripción compatible con `useSyncExternalStore`. */
export function suscribirVisores(callback) {
  oyentes.add(callback);
  if (!canalOperador) {
    canalOperador = new BroadcastChannel(NOMBRE_CANAL);
    canalOperador.onmessage = alRecibir;
    canalOperador.postMessage({ tipo: "quien" });
  }
  return () => {
    oyentes.delete(callback);
    if (oyentes.size === 0 && canalOperador) {
      canalOperador.close();
      canalOperador = null;
      visores.clear();
    }
  };
}

export function hayVisorAbierto() {
  return visores.size > 0;
}

/**
 * Pide a todos los visores que se cierren.
 * @returns {Promise<boolean>} `false` si alguno avisó que el navegador no lo dejó cerrarse.
 */
export function cerrarVisores() {
  if (!canalOperador) return Promise.resolve(true);
  return new Promise((resolve) => {
    let cerrados = true;
    const alFallar = () => {
      cerrados = false;
    };
    esperandoCierre.add(alFallar);
    canalOperador?.postMessage({ tipo: "cerrar" });
    setTimeout(() => {
      esperandoCierre.delete(alFallar);
      resolve(cerrados);
    }, ESPERA_CIERRE_MS);
  });
}
