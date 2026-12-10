'use client';
import { formatearHora, textoCantidadNumeros } from '@/lib/juego.mjs';

function horario(partida) {
  const inicio = formatearHora(partida.inicio);
  const fin = formatearHora(partida.fin);
  if (inicio && fin) return `${inicio} – ${fin}`;
  return fin || inicio;
}

/** Lista de partidas terminadas (la más reciente primero) con botón para ver cada una. */
export default function PartidasJugadas({ partidas, onVer }) {
  if (partidas.length === 0) return null;

  return (
    <ul className="partidas-lista">
      {[...partidas].reverse().map((partida) => (
        <li key={partida.numero} className="partidas-lista__item">
          <span className="partidas-lista__numero">Partida #{partida.numero}</span>
          <span className="partidas-lista__detalle">
            {textoCantidadNumeros(partida.historial.length)}
            {horario(partida) ? ` · ${horario(partida)}` : ''}
          </span>
          <button
            type="button"
            className="button-link"
            onClick={() => onVer(partida)}
            aria-label={`Ver números de la partida ${partida.numero}`}
          >
            Ver
          </button>
        </li>
      ))}
    </ul>
  );
}
