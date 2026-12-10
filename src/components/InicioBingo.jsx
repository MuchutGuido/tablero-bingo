'use client';
import BingoForm from './BingoForm';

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
    </section>
  );
}
