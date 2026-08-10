const STORAGE_KEY = "bingo-game-state";

function getStorage() {
  if (typeof window !== "undefined" && window.localStorage) {
    return window.localStorage;
  }

  if (typeof globalThis.localStorage !== "undefined") {
    return globalThis.localStorage;
  }

  return null;
}

export function loadPersistedGameState() {
  const storage = getStorage();
  if (!storage)
    return {
      partidaId: 1,
      numerosCantados: [],
      historialLista: [],
      ultimoNumero: null,
    };

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        partidaId: 1,
        numerosCantados: [],
        historialLista: [],
        ultimoNumero: null,
      };
    }

    const parsed = JSON.parse(raw);
    return {
      partidaId: parsed.partidaId ?? 1,
      numerosCantados: Array.isArray(parsed.numerosCantados)
        ? parsed.numerosCantados
        : [],
      historialLista: Array.isArray(parsed.historialLista)
        ? parsed.historialLista
        : [],
      ultimoNumero: parsed.ultimoNumero ?? null,
    };
  } catch {
    return {
      partidaId: 1,
      numerosCantados: [],
      historialLista: [],
      ultimoNumero: null,
    };
  }
}

export function persistGameState(state) {
  const storage = getStorage();
  if (!storage) return;

  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}
