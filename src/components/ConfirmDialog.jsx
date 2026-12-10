'use client';
import { useEffect, useId, useRef } from 'react';

export default function ConfirmDialog({
  abierto,
  titulo,
  mensaje,
  textoConfirmar,
  onConfirmar,
  onCancelar,
}) {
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
      className="confirm-dialog"
      aria-labelledby={tituloId}
      // Escape: lo manejamos nosotros para mantener `abierto` sincronizado.
      onCancel={(event) => {
        event.preventDefault();
        onCancelar();
      }}
      // Click en el fondo oscuro (fuera del contenido) = cancelar.
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancelar();
      }}
    >
      <div className="confirm-dialog__content">
        <h2 id={tituloId} className="confirm-dialog__title">{titulo}</h2>
        <p className="confirm-dialog__message">{mensaje}</p>
        <div className="confirm-dialog__actions">
          {/* El foco inicial va a "Cancelar": un Enter accidental no borra nada. */}
          <button type="button" className="button-secondary" onClick={onCancelar} autoFocus>
            Cancelar
          </button>
          <button type="button" className="button-danger" onClick={onConfirmar}>
            {textoConfirmar}
          </button>
        </div>
      </div>
    </dialog>
  );
}
