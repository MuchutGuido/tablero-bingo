'use client';
import { formatearNumero } from '@/lib/juego.mjs';

export default function Tablero({ numerosCantados, ultimoNumero }) {
  return (
    <div className="bingo-board" aria-label="Tablero de bingo con números del 00 al 99">
      {Array.from({ length: 100 }, (_, index) => {
        const numeroFormateado = formatearNumero(index);
        const marcado = numerosCantados.has(index);
        const esUltimo = marcado && ultimoNumero === index;

        return (
          <div
            key={index}
            className={`bingo-cell ${marcado ? 'bingo-cell--marked' : ''} ${esUltimo ? 'bingo-cell--last' : ''}`}
          >
            {numeroFormateado}
          </div>
        );
      })}
    </div>
  );
}
