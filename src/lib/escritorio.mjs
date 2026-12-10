// Descarga de la app de escritorio (Windows).

/**
 * Siempre baja el instalador del último release publicado en GitHub. Para que funcione,
 * cada release tiene que incluir el archivo `Bingo-Setup.exe` que genera `npm run dist`.
 */
export const URL_DESCARGA_WINDOWS =
  "https://github.com/MuchutGuido/tablero-bingo/releases/latest/download/Bingo-Setup.exe";

/** `true` si la página corre dentro de la app de escritorio (Electron), donde no tiene sentido ofrecer la descarga. */
export function esAppEscritorio() {
  return typeof navigator !== "undefined" && /\bElectron\//.test(navigator.userAgent);
}
