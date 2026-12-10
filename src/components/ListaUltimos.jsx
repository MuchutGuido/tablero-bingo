'use client';
import { useRef, useState } from 'react';
import { formatearNumero } from '@/lib/juego.mjs';

const CANTIDAD_RECIENTES = 7;

export default function ListaUltimos({ partidaId, historialLista, onAgregarNumero, onEliminarUltimo }) {
  const [inputNumero, setInputNumero] = useState('');
  const inputRef = useRef(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!inputNumero) return;

    if (onAgregarNumero(inputNumero)) {
      setInputNumero('');
    } else {
      // Si hubo error, dejamos el texto seleccionado para que el próximo dígito lo reemplace.
      inputRef.current?.select();
    }
    inputRef.current?.focus();
  };

  const cantidad = historialLista.length;

  return (
    <div className="bingo-sidebar">
      <div className="status-row status-row--sidebar">
        <span className="status-chip">Partida #{partidaId}</span>
        <span className="status-chip">
          {cantidad} {cantidad === 1 ? 'número cantado' : 'números cantados'}
        </span>
      </div>

      <div className="bingo-panel input-card">
        <p className="panel-title">Agregar número</p>
        <form onSubmit={handleSubmit}>
          <div className="input-row">
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              pattern="\d{1,2}"
              maxLength={2}
              autoComplete="off"
              value={inputNumero}
              // Solo dígitos, máximo dos: descarta "-", ".", "e", espacios, etc.
              onChange={(event) => setInputNumero(event.target.value.replace(/\D/g, '').slice(0, 2))}
              placeholder="00 - 99"
              className="input-number"
              aria-label="Número de bingo"
            />
            <button type="submit" className="button-submit">
              Agregar
            </button>
          </div>
        </form>
      </div>

      <div className="bingo-panel">
        <div className="panel-header-row">
          <p className="panel-title">Últimos números</p>
          {cantidad > 0 ? (
            <button
              type="button"
              className="button-delete"
              onClick={onEliminarUltimo}
              aria-label="Eliminar último número"
              title="Eliminar último número"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6h18" />
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
              </svg>
            </button>
          ) : null}
        </div>

        <div className="recent-numbers" aria-label={`Últimos ${CANTIDAD_RECIENTES} números cantados`}>
          {Array.from({ length: CANTIDAD_RECIENTES }, (_, index) => {
            const numero = historialLista[index];
            const esReciente = index === 0 && numero !== undefined;

            return (
              <div
                key={index}
                className={`recent-slot ${esReciente ? 'recent-slot--active' : ''}`}
              >
                {numero !== undefined ? formatearNumero(numero) : '​'}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
