'use client';
import { useState } from 'react';

export default function ListaUltimos({ historialLista, onAgregarNumero }) {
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
        <p className="panel-title">Últimos números</p>
        <div className="recent-numbers" aria-label="Últimos seis números cantados">
          {Array.from({ length: 6 }).map((_, index) => {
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

        <div className="history-list" aria-label="Historial de números cantados">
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
        </div>
      </div>
    </div>
  );
}
