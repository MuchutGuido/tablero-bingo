"use client";
import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import Tablero from "@/components/Tablero";
import ListaUltimos from "@/components/ListaUltimos";
import { loadPersistedGameState, persistGameState } from "@/lib/juegoStorage";

export default function JuegoPage() {
  const [partidaId, setPartidaId] = useState(1);
  const [numerosCantados, setNumerosCantados] = useState<Set<number>>(
    new Set(),
  );
  const [historialLista, setHistorialLista] = useState<number[]>([]);
  const [ultimoNumero, setUltimoNumero] = useState<number | null>(null);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("bingo-theme");
    const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)")
      .matches
      ? "dark"
      : "light";
    setTheme(savedTheme ?? preferredTheme);
  }, []);

  useEffect(() => {
    const persistedState = loadPersistedGameState();
    setPartidaId(persistedState.partidaId);
    setNumerosCantados(new Set(persistedState.numerosCantados));
    setHistorialLista(persistedState.historialLista);
    setUltimoNumero(persistedState.ultimoNumero);
  }, []);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("theme-dark");
    } else {
      document.documentElement.classList.remove("theme-dark");
    }
    window.localStorage.setItem("bingo-theme", theme);
  }, [theme]);

  useEffect(() => {
    persistGameState({
      partidaId,
      numerosCantados: Array.from(numerosCantados),
      historialLista,
      ultimoNumero,
    });
  }, [partidaId, numerosCantados, historialLista, ultimoNumero]);

  const toggleTheme = () =>
    setTheme((current) => (current === "dark" ? "light" : "dark"));

  const controlarNuevoNumero = async (nuevoNumeroTexto: string) => {
    const num = parseInt(nuevoNumeroTexto, 10);
    if (isNaN(num) || num < 0 || num > 99) {
      toast.error("Número inválido. Debe estar entre 00 y 99.");
      return;
    }

    if (numerosCantados.has(num)) {
      toast.error("Ese número ya salió en esta partida.");
      return;
    }

    const nuevoOrden = historialLista.length + 1;

    try {
      setNumerosCantados((actual) => new Set([...actual, num]));
      setHistorialLista((actual) => [num, ...actual]);
      setUltimoNumero(num);
      toast.success(`Número ${String(num).padStart(2, "0")} agregado`);
    } catch (error) {
      console.error(error);
      toast.error("No se pudo guardar el estado local.");
    }
  };

  const eliminarUltimoNumero = () => {
    if (historialLista.length === 0) {
      toast.error("No hay números para eliminar.");
      return;
    }

    const [eliminado, ...resto] = historialLista;
    const nuevosCantados = new Set(numerosCantados);
    nuevosCantados.delete(eliminado);

    setNumerosCantados(nuevosCantados);
    setHistorialLista(resto);
    setUltimoNumero(resto[0] ?? null);
    toast(`Número ${String(eliminado).padStart(2, "0")} eliminado`, {
      icon: (
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="#ef4444"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 6h18" />
          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
        </svg>
      ),
    });
  };

  const limpiarPartida = () => {
    setNumerosCantados(new Set());
    setHistorialLista([]);
    setUltimoNumero(null);
    toast.success("Partida limpiada");
  };

  const nuevaPartida = () => {
    const siguiente = partidaId + 1;
    setPartidaId(siguiente);
    setNumerosCantados(new Set());
    setHistorialLista([]);
    setUltimoNumero(null);
    toast.success(`Partida nueva #${siguiente}`);
  };

  return (
    <main className="bingo-shell">
      <header className="bingo-header">
        <div className="header-info">
          <h3>Tablero de bingo</h3>
          <p className="subtitle">
            Ingresa números del 00 al 99 y observa cómo se marcan
            automáticamente.
          </p>
        </div>

        <div className="header-controls">
          <div className="header-actions">
            <button
              type="button"
              className="button-secondary"
              onClick={limpiarPartida}
            >
              Limpiar partida
            </button>
            <button
              type="button"
              className="button-primary"
              onClick={nuevaPartida}
            >
              Nueva partida
            </button>
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
            >
              {theme === "dark" ? "Modo claro" : "Modo oscuro"}
            </button>
          </div>
        </div>
      </header>

      <section className="bingo-grid-layout">
        <div className="bingo-panel bingo-panel--main">
          <Tablero
            numerosCantados={numerosCantados}
            ultimoNumero={ultimoNumero}
          />
        </div>

        <aside className="bingo-panel bingo-panel--side">
          <ListaUltimos
            partidaId={partidaId}
            historialLista={historialLista}
            onAgregarNumero={controlarNuevoNumero}
            onEliminarUltimo={eliminarUltimoNumero}
          />
        </aside>
      </section>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: "18px",
            background: "var(--surface)",
            color: "var(--foreground)",
            boxShadow: "var(--shadow)",
            border: "1px solid var(--border)",
          },
          success: {
            iconTheme: {
              primary: "#22c55e",
              secondary: "#ffffff",
            },
          },
          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#ffffff",
            },
          },
        }}
      />
    </main>
  );
}
