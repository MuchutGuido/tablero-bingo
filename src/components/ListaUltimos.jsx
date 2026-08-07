'use client';
import { useState } from 'react';

export default function ListaUltimos({ partidaId, historialLista, onAgregarNumero, onEliminarUltimo }) {
  const [inputNumero, setInputNumero] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = inputNumero.trim();
    if (!trimmed) return;

    onAgregarNumero(trimmed);
    setInputNumero('');
  };

  return (
    
    <div className="bingo-sidebar">
      <div className="status-row status-row--sidebar">
        <span className="status-chip">Partida #{partidaId}</span>
        <span className="status-chip">{historialLista.length} números cantados</span>
      </div>

      <div className="bingo-panel input-card">
        <p className="panel-title">Agregar número</p>
        <form onSubmit={handleSubmit}>
          <div className="input-row">
            <input
              type="number"
              min="0"
              max="99"
              value={inputNumero}
              onChange={(event) => setInputNumero(event.target.value)}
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
          {historialLista.length > 0 ? (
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

        <div className="recent-numbers" aria-label="Últimos siete números cantados">
          {Array.from({ length: 7 }).map((_, index) => {
            const numero = historialLista[index];
            const esReciente = index === 0 && numero !== undefined;

            return (
              <div
                key={index}
                className={`recent-slot ${esReciente ? 'recent-slot--active' : ''}`}
              >
                {numero !== undefined ? String(numero).padStart(2, '0') : '\u200B'}
              </div>
            );
          })}
        </div>

        {/* <div className="history-list" aria-label="Historial de números cantados">
          {historialLista.length > 0 ? (
            historialLista.map((numero, index) => (
              <div key={index} className="history-item">
                <span>{String(numero).padStart(2, '0')}</span>
                <span>{index === 0 ? 'Nuevo' : `${index + 1}°`}</span>
              </div>
            ))
          ) : (
            <p className="history-empty">
              Aún no hay números cantados. Ingresa uno para comenzar el juego.
            </p>
          )}
        </div> */}
      </div>
    </div>
  );
}
