'use client';
import toast, { Toaster } from 'react-hot-toast';
import { guardarEstado } from '@/lib/juegoStorage.mjs';

const TOAST_DESHACER = 'deshacer';

export const iconoPapelera = (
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
export function avisarConDeshacer(mensaje, estadoPrevio, icono = '✅') {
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
            toast.success('Cambio deshecho');
          }}
        >
          Deshacer
        </button>
      </span>
    ),
    { id: TOAST_DESHACER, duration: 8000, icon: icono },
  );
}

/** Un "Deshacer" pendiente deja de tener sentido cuando hay un cambio nuevo. */
export function descartarDeshacer() {
  toast.dismiss(TOAST_DESHACER);
}

export default function Avisos() {
  return (
    <Toaster
      // Abajo al centro: arriba a la derecha tapaba los botones del encabezado.
      position="bottom-center"
      toastOptions={{
        style: {
          borderRadius: '18px',
          background: 'var(--surface)',
          color: 'var(--foreground)',
          boxShadow: 'var(--shadow)',
          border: '1px solid var(--border)',
        },
        success: { iconTheme: { primary: '#22c55e', secondary: '#ffffff' } },
        error: { iconTheme: { primary: '#ef4444', secondary: '#ffffff' } },
      }}
    />
  );
}
