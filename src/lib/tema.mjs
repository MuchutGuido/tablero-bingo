// Tema claro/oscuro. El tema inicial lo aplica SCRIPT_TEMA (inline en el <head>) antes del
// primer pintado, para evitar el parpadeo. React solo lee y cambia la clase del <html>.

export const TEMA_STORAGE_KEY = "bingo-theme";
export const CLASE_OSCURO = "theme-dark";

export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${TEMA_STORAGE_KEY}");if(t!=="dark"&&t!=="light"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}if(t==="dark")document.documentElement.classList.add("${CLASE_OSCURO}")}catch(e){}})()`;

/** @typedef {"light" | "dark"} Tema */

/** @type {Set<() => void>} */
const suscriptores = new Set();

/** @returns {Tema} */
export function obtenerTema() {
  return document.documentElement.classList.contains(CLASE_OSCURO) ? "dark" : "light";
}

/** @returns {Tema} */
export function obtenerTemaServidor() {
  return "light";
}

/** @param {Tema} tema */
export function cambiarTema(tema) {
  document.documentElement.classList.toggle(CLASE_OSCURO, tema === "dark");
  try {
    localStorage.setItem(TEMA_STORAGE_KEY, tema);
  } catch {
    // Si no se puede guardar, el tema igual se aplica en esta sesión.
  }
  for (const callback of suscriptores) callback();
}

/**
 * Si el tema cambia en otra ventana (por ejemplo, el operador lo cambia y el visor está
 * abierto en el proyector), se aplica también acá.
 * @param {StorageEvent} evento
 */
function alCambiarOtraVentana(evento) {
  if (evento.key !== TEMA_STORAGE_KEY) return;
  document.documentElement.classList.toggle(CLASE_OSCURO, evento.newValue === "dark");
  for (const callback of suscriptores) callback();
}

/** @param {() => void} callback */
export function suscribirTema(callback) {
  suscriptores.add(callback);
  if (suscriptores.size === 1) window.addEventListener("storage", alCambiarOtraVentana);
  return () => {
    suscriptores.delete(callback);
    if (suscriptores.size === 0) window.removeEventListener("storage", alCambiarOtraVentana);
  };
}
