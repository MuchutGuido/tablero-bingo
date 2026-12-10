'use client';
import { useEffect, useId, useRef } from 'react';

/** Ventana modal accesible basada en <dialog>. Escape y click en el fondo llaman a onCerrar. */
export default function Modal({ abierto, titulo, onCerrar, className = '', children }) {
  const ref = useRef(null);
  const tituloId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (abierto && !dialog.open) dialog.showModal();
    if (!abierto && dialog.open) dialog.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-labelledby={tituloId}
      // Escape: lo manejamos nosotros para mantener `abierto` sincronizado.
      onCancel={(event) => {
        event.preventDefault();
        onCerrar();
      }}
      // Click en el fondo oscuro (fuera del contenido) = cerrar.
      onClick={(event) => {
        if (event.target === event.currentTarget) onCerrar();
      }}
    >
      {abierto ? (
        <div className="modal__content">
          <h2 id={tituloId} className="modal__title">{titulo}</h2>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}
