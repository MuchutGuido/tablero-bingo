"use client";
import { useMemo, useState, useSyncExternalStore, type ReactElement } from "react";
import toast, { Toaster } from "react-hot-toast";
import Tablero from "@/components/Tablero";
import ListaUltimos from "@/components/ListaUltimos";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  agregarNumero,
  eliminarUltimo,
  formatearNumero,
  limpiarPartida,
  nuevaPartida,
  parsearEntrada,
} from "@/lib/juego.mjs";
import {
  guardarEstado,
  obtenerEstado,
  obtenerEstadoServidor,
  suscribir,
} from "@/lib/juegoStorage.mjs";
import {
  cambiarTema,
  obtenerTema,
  obtenerTemaServidor,
  suscribirTema,
} from "@/lib/tema.mjs";

type EstadoJuego = ReturnType<typeof obtenerEstado>;
type Confirmacion = "limpiar" | "nueva" | null;

const TOAST_DESHACER = "deshacer";

const iconoPapelera = (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="#ef4444"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 6h18" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
  </svg>
);

/** Muestra un aviso con botón "Deshacer" que restaura `estadoPrevio`. */
function avisarConDeshacer(
  mensaje: string,
  estadoPrevio: EstadoJuego,
  icono?: ReactElement | string,
) {
  toast(
    (t) => (
      <span className="toast-undo">
        <span>{mensaje}</span>
        <button
          type="button"
          className="toast-undo__button"
          onClick={() => {
            guardarEstado(estadoPrevio);
            toast.dismiss(t.id);
            toast.success("Cambio deshecho");
          }}
        >
          Deshacer
        </button>
      </span>
    ),
    { id: TOAST_DESHACER, duration: 8000, icon: icono ?? "✅" },
  );
}

export default function JuegoPage() {
  const estado = useSyncExternalStore(
    suscribir,
    obtenerEstado,
    obtenerEstadoServidor,
  );
  const tema = useSyncExternalStore(
    suscribirTema,
    obtenerTema,
    obtenerTemaServidor,
  );
  const [confirmacion, setConfirmacion] = useState<Confirmacion>(null);

  const { partidaId, historial } = estado;
  const numerosCantados = useMemo(() => new Set(historial), [historial]);
  const ultimoNumero = historial[0] ?? null;

  const controlarNuevoNumero = (texto: string): boolean => {
    const entrada = parsearEntrada(texto);
    if (!entrada.ok) {
      toast.error(entrada.error);
      return false;
    }

    const resultado = agregarNumero(estado, entrada.numero);
    if (!resultado.ok) {
      toast.error(resultado.error);
      return false;
    }

    // Un "Deshacer" pendiente ya no aplica: restauraría un estado sin este número.
    toast.dismiss(TOAST_DESHACER);
    guardarEstado(resultado.estado);
    toast.success(`Número ${formatearNumero(entrada.numero)} agregado`);
    return true;
  };

  const eliminarUltimoNumero = () => {
    const resultado = eliminarUltimo(estado);
    if (!resultado.ok) {
      toast.error(resultado.error);
      return;
    }

    guardarEstado(resultado.estado);
    avisarConDeshacer(
      `Número ${formatearNumero(resultado.eliminado)} eliminado`,
      estado,
      iconoPapelera,
    );
  };

  const confirmarLimpiar = () => {
    if (historial.length === 0) {
      toast("La partida ya está vacía.");
      return;
    }
    setConfirmacion("limpiar");
  };

  const confirmarNueva = () => {
    // Sin números cantados no hay nada que perder: no hace falta confirmar.
    if (historial.length === 0) {
      ejecutarNuevaPartida();
      return;
    }
    setConfirmacion("nueva");
  };

  const ejecutarLimpiar = () => {
    guardarEstado(limpiarPartida(estado));
    avisarConDeshacer("Partida limpiada", estado);
  };

  const ejecutarNuevaPartida = () => {
    const siguiente = nuevaPartida(estado);
    guardarEstado(siguiente);
    avisarConDeshacer(`Partida nueva #${siguiente.partidaId}`, estado);
  };

  const aceptarConfirmacion = () => {
    if (confirmacion === "limpiar") ejecutarLimpiar();
    if (confirmacion === "nueva") ejecutarNuevaPartida();
    setConfirmacion(null);
  };

  const cantidad = historial.length;
  const textoBorrado =
    cantidad === 1
      ? "Se va a borrar el número cantado"
      : `Se van a borrar los ${cantidad} números cantados`;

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
              onClick={confirmarLimpiar}
            >
              Limpiar partida
            </button>
            <button
              type="button"
              className="button-primary"
              onClick={confirmarNueva}
            >
              Nueva partida
            </button>
            <button
              type="button"
              className="theme-toggle"
              onClick={() => cambiarTema(tema === "dark" ? "light" : "dark")}
            >
              {tema === "dark" ? "Modo claro" : "Modo oscuro"}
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
            historialLista={historial}
            onAgregarNumero={controlarNuevoNumero}
            onEliminarUltimo={eliminarUltimoNumero}
          />
        </aside>
      </section>

      <ConfirmDialog
        abierto={confirmacion !== null}
        titulo={
          confirmacion === "nueva" ? "¿Empezar una partida nueva?" : "¿Limpiar la partida?"
        }
        mensaje={`${textoBorrado} de la partida #${partidaId}. Vas a poder deshacerlo durante unos segundos.`}
        textoConfirmar={confirmacion === "nueva" ? "Nueva partida" : "Limpiar"}
        onConfirmar={aceptarConfirmacion}
        onCancelar={() => setConfirmacion(null)}
      />

      <Toaster
        // Abajo al centro: arriba a la derecha tapaba los botones del encabezado.
        position="bottom-center"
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
