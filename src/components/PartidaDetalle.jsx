'use client';
import Modal from './Modal';
import Tablero from './Tablero';
import { formatearNumero, textoCantidadNumeros } from '@/lib/juego.mjs';

/** Muestra los números de una partida terminada, para verificar reclamos. */
export default function PartidaDetalle({ partida, onCerrar }) {
  const historial = partida?.historial ?? [];
  // El historial se guarda con el más reciente primero; acá lo mostramos en orden de salida.
  const enOrden = [...historial].reverse();

  return (
    <Modal
      abierto={partida !== null}
      titulo={partida ? `Partida #${partida.numero}` : ''}
      onCerrar={onCerrar}
      className="modal--ancho"
    >
      <p className="modal__message">{textoCantidadNumeros(historial.length)} cantados.</p>
      <div className="tablero-compacto">
        <Tablero numerosCantados={new Set(historial)} ultimoNumero={null} />
      </div>
      {enOrden.length > 0 ? (
        <>
          <p className="panel-title">Orden de salida</p>
          <ol className="orden-salida">
            {enOrden.map((numero, indice) => (
              <li key={numero}>
                <span className="orden-salida__posicion">{indice + 1}º</span>
                {formatearNumero(numero)}
              </li>
            ))}
          </ol>
        </>
      ) : null}
      <div className="modal__actions">
        <button type="button" className="button-primary" onClick={onCerrar} autoFocus>
          Cerrar
        </button>
      </div>
    </Modal>
  );
}
