'use client';
import { useEffect } from 'react';
import Tablero from './Tablero';
import { formatearNumero } from '@/lib/juego.mjs';
import { usePantallaCompleta } from '@/lib/hooks';
import { anunciarVisor } from '@/lib/canalVisor.mjs';

const CANTIDAD_ANTERIORES = 8;

/**
 * Pantalla para el proyector: solo lectura. Se actualiza sola cuando el operador carga
 * números en la otra ventana (el store escucha los cambios de localStorage).
 */
export default function Visor({ estado }) {
  const pantallaCompleta = usePantallaCompleta();

  useEffect(() => {
    document.title = estado.nombre ? `Visor · ${estado.nombre}` : 'Visor · Bingo';
  }, [estado.nombre]);

  // Avisa al operador que el visor está abierto, y se cierra cuando él lo pide.
  useEffect(() => anunciarVisor(), []);

  const alternarPantallaCompleta = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen?.();
    }
  };

  const botonPantallaCompleta = (
    <button
      type="button"
      className={`visor__fullscreen ${pantallaCompleta ? 'visor__fullscreen--discreto' : ''}`}
      onClick={alternarPantallaCompleta}
      title={pantallaCompleta ? 'Salir de pantalla completa (Esc)' : 'Pantalla completa'}
    >
      {pantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'}
    </button>
  );

  if (estado.nombre === null) {
    return (
      <main className="visor visor--mensaje">
        <p className="visor__espera">Esperando que comience el bingo…</p>
        {botonPantallaCompleta}
      </main>
    );
  }

  if (estado.terminado) {
    return (
      <main className="visor visor--mensaje">
        <h1 className="visor__titulo">{estado.nombre}</h1>
        <p className="visor__espera">¡Gracias por participar!</p>
        {botonPantallaCompleta}
      </main>
    );
  }

  const { historial, partidaId } = estado;
  const ultimo = historial[0];
  const anteriores = historial.slice(1, 1 + CANTIDAD_ANTERIORES);

  return (
    <main className="visor">
      <header className="visor__header">
        <h1 className="visor__titulo">{estado.nombre}</h1>
        <p className="visor__partida">Partida #{partidaId}</p>
      </header>

      <div className="visor__cuerpo">
        <section className="visor__lateral" aria-label="Último número">
          <p className="visor__etiqueta">Último número</p>
          {/* key: el número se vuelve a montar y se anima cada vez que cambia. */}
          <div key={ultimo ?? 'vacio'} className="visor__ultimo" aria-live="polite">
            {ultimo !== undefined ? formatearNumero(ultimo) : '--'}
          </div>
          <p className="visor__contador">
            {historial.length === 0
              ? 'La partida está por comenzar'
              : `${historial.length} ${historial.length === 1 ? 'número cantado' : 'números cantados'}`}
          </p>

          {anteriores.length > 0 ? (
            <>
              <p className="visor__etiqueta">Anteriores</p>
              <ol className="visor__anteriores">
                {anteriores.map((numero) => (
                  <li key={numero}>{formatearNumero(numero)}</li>
                ))}
              </ol>
            </>
          ) : null}
        </section>

        <section className="visor__tablero" aria-label="Tablero">
          <Tablero numerosCantados={new Set(historial)} ultimoNumero={ultimo ?? null} />
        </section>
      </div>

      {botonPantallaCompleta}
    </main>
  );
}
