'use client';
import Modal from './Modal';

export default function ConfirmDialog({
  abierto,
  titulo,
  mensaje,
  textoConfirmar,
  peligroso = true,
  onConfirmar,
  onCancelar,
}) {
  return (
    <Modal abierto={abierto} titulo={titulo} onCerrar={onCancelar}>
      <p className="modal__message">{mensaje}</p>
      <div className="modal__actions">
        {/* El foco inicial va a "Cancelar": un Enter accidental no hace nada. */}
        <button type="button" className="button-secondary" onClick={onCancelar} autoFocus>
          Cancelar
        </button>
        <button
          type="button"
          className={peligroso ? 'button-danger' : 'button-primary'}
          onClick={onConfirmar}
        >
          {textoConfirmar}
        </button>
      </div>
    </Modal>
  );
}
