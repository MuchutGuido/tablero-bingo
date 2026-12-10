'use client';
import { useState } from 'react';
import PartidasJugadas from './PartidasJugadas';
import PartidaDetalle from './PartidaDetalle';
import { formatearFecha } from '@/lib/juego.mjs';

/** Pantalla final de un bingo terminado. */
export default function ResumenBingo({ estado, onNuevoBingo }) {
  const [partidaVista, setPartidaVista] = useState(null);
  const { nombre, fecha, partidasJugadas } = estado;
  const totalNumeros = partidasJugadas.reduce((total, p) => total + p.historial.length, 0);

  return (
    <section className="resumen-bingo">
      <div className="bingo-panel resumen-bingo__panel">
        <p className="eyebrow">Bingo terminado</p>
        <h1 className="resumen-bingo__title">{nombre}</h1>
        {fecha ? <p className="subtitle">{formatearFecha(fecha)}</p> : null}

        <div className="status-row">
          <span className="status-chip">
            {partidasJugadas.length} {partidasJugadas.length === 1 ? 'partida jugada' : 'partidas jugadas'}
          </span>
          <span className="status-chip">{totalNumeros} números cantados en total</span>
        </div>

        {partidasJugadas.length > 0 ? (
          <PartidasJugadas partidas={partidasJugadas} onVer={setPartidaVista} />
        ) : (
          <p className="history-empty">No se jugó ninguna partida.</p>
        )}

        <div className="modal__actions">
          <button type="button" className="button-primary" onClick={onNuevoBingo}>
            Nuevo bingo
          </button>
        </div>
      </div>

      <PartidaDetalle partida={partidaVista} onCerrar={() => setPartidaVista(null)} />
    </section>
  );
}
