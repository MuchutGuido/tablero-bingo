'use client';
import { useEffect, useState } from 'react';
import Tablero from '@/components/Tablero';
import ListaUltimos from '@/components/ListaUltimos';

export default function JuegoPage() {
  const [partidaId] = useState(1);
  const [numerosCantados, setNumerosCantados] = useState(new Set());
  const [historialLista, setHistorialLista] = useState([]);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('bingo-theme');
    const preferredTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    setTheme(savedTheme ?? preferredTheme);
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('theme-dark');
    } else {
      document.documentElement.classList.remove('theme-dark');
    }
    window.localStorage.setItem('bingo-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'));

  const controlarNuevoNumero = async (nuevoNumeroTexto) => {
    const num = parseInt(nuevoNumeroTexto, 10);
    if (isNaN(num) || num < 0 || num > 99) return alert('Número inválido. Debe estar entre 00 y 99.');
    if (numerosCantados.has(num)) return alert('Ese número ya salió en esta partida.');

    const nuevoOrden = historialLista.length + 1;

    try {
      const respuesta = await fetch('/api/numero', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ partidaId, numero: num, orden: nuevoOrden }),
      });

      if (!respuesta.ok) throw new Error('Error al guardar en BD');

      setNumerosCantados(new Set([...numerosCantados, num]));
      setHistorialLista([num, ...historialLista]);
    } catch (error) {
      console.error(error);
      alert('No se pudo conectar con la base de datos de SQLite.');
    }
  };

  return (
    <main className="bingo-shell">
      <header className="bingo-header">
        <div>
          {/* <p className="eyebrow">Bingo en vivo</p> */}
          <h1>Tablero de bingo</h1>
          <p className="subtitle">
            Ingresa números del 00 al 99 y observa cómo se marcan automáticamente.
          </p>
          <div className="status-row">
            <span className="status-chip">Partida #{partidaId}</span>
            <span className="status-chip">{historialLista.length} números cantados</span>
          </div>
        </div>

        <button type="button" className="theme-toggle" onClick={toggleTheme}>
          {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        </button>
      </header>

      <section className="bingo-grid-layout">
        <div className="bingo-panel bingo-panel--main">
          <Tablero numerosCantados={numerosCantados} />
        </div>

        <aside className="bingo-panel bingo-panel--side">
          <ListaUltimos historialLista={historialLista} onAgregarNumero={controlarNuevoNumero} />
        </aside>
      </section>
    </main>
  );
}
