'use client';
import BingoForm from './BingoForm';
import { URL_DESCARGA_WINDOWS, esAppEscritorio } from '../lib/escritorio.mjs';

/** Pantalla que se muestra cuando no hay un bingo en curso. */
export default function InicioBingo({ onCrear }) {
  return (
    <section className="inicio-bingo">
      <div className="bingo-panel inicio-bingo__panel">
        <p className="eyebrow">Nuevo bingo</p>
        <h1 className="inicio-bingo__title">¿Cómo se llama este bingo?</h1>
        <p className="subtitle">
          El nombre se muestra en el tablero y en el visor. El bingo empieza en la partida #1.
        </p>
        <BingoForm textoEnviar="Comenzar bingo" onEnviar={onCrear} />
      </div>

      {esAppEscritorio() ? null : (
        <p className="inicio-bingo__descarga">
          ¿Lo usás en una computadora con Windows?{' '}
          <a href={URL_DESCARGA_WINDOWS} target="_blank" rel="noopener noreferrer">Descargá la app de escritorio</a>
        </p>
      )}
    </section>
  );
}
