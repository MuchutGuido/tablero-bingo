// Hooks que conectan los stores externos (localStorage, URL, pantalla completa) con React.
import { useSyncExternalStore } from "react";
import { obtenerEstado, obtenerEstadoServidor, suscribir } from "./juegoStorage.mjs";
import { obtenerTema, obtenerTemaServidor, suscribirTema } from "./tema.mjs";
import { hayVisorAbierto, suscribirVisores } from "./canalVisor.mjs";

/** Estado del juego, o `null` mientras se hidrata la página. */
export function useEstadoJuego() {
  return useSyncExternalStore(suscribir, obtenerEstado, obtenerEstadoServidor);
}

export function useTema() {
  return useSyncExternalStore(suscribirTema, obtenerTema, obtenerTemaServidor);
}

// --- Vista: operador o visor -------------------------------------------------------------
// El visor es la misma página con "#visor" en la URL. No usamos una ruta /visor porque el
// assetPrefix relativo que necesita el build para file:// (Electron) rompe las rutas anidadas.

export const HASH_VISOR = "#visor";

function suscribirHash(callback) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

/** @returns {"operador" | "visor" | null} `null` mientras se hidrata. */
export function useVista() {
  return useSyncExternalStore(
    suscribirHash,
    () => (window.location.hash === HASH_VISOR ? "visor" : "operador"),
    () => null,
  );
}

/** URL del visor a partir de la página actual (funciona en http y en file://). */
export function urlVisor() {
  const url = new URL(window.location.href);
  url.hash = HASH_VISOR;
  return url.toString();
}

// --- Pantalla completa ---------------------------------------------------------------------

function suscribirPantallaCompleta(callback) {
  document.addEventListener("fullscreenchange", callback);
  return () => document.removeEventListener("fullscreenchange", callback);
}

export function usePantallaCompleta() {
  return useSyncExternalStore(
    suscribirPantallaCompleta,
    () => document.fullscreenElement !== null,
    () => false,
  );
}

// --- Visor abierto ---------------------------------------------------------------------------

/** `true` mientras haya al menos una ventana del visor abierta. */
export function useVisorAbierto() {
  return useSyncExternalStore(suscribirVisores, hayVisorAbierto, () => false);
}
