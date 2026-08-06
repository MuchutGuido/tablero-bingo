'use client';
import { useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import Tablero from '@/components/Tablero';
import ListaUltimos from '@/components/ListaUltimos';

export default function JuegoPage() {
  const [partidaId, setPartidaId] = useState(1);
  const [numerosCantados, setNumerosCantados] = useState(new Set());
  const [historialLista, setHistorialLista] = useState([]);
  const [ultimoNumero, setUltimoNumero] = useState(null);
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
    if (isNaN(num) || num < 0 || num > 99) {
      toast.error('Número inválido. Debe estar entre 00 y 99.');
      return;
    }

    if (numerosCantados.has(num)) {
      toast.error('Ese número ya salió en esta partida.');
      return;
    }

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
      setUltimoNumero(num);
      toast.success(`Número ${String(num).padStart(2, '0')} agregado`);
    } catch (error) {
      console.error(error);
      toast.error('No se pudo conectar con la base de datos.');
    }
  };

  const eliminarUltimoNumero = () => {
    if (historialLista.length === 0) {
      toast.error('No hay números para eliminar.');
      return;
    }

    const [eliminado, ...resto] = historialLista;
    const nuevosCantados = new Set(numerosCantados);
    nuevosCantados.delete(eliminado);

    setNumerosCantados(nuevosCantados);
    setHistorialLista(resto);
    setUltimoNumero(resto[0] ?? null);
    toast(`Número ${String(eliminado).padStart(2, '0')} eliminado`, {
      icon: '🗑️',
    });
  };

  const limpiarPartida = () => {
    setNumerosCantados(new Set());
    setHistorialLista([]);
    setUltimoNumero(null);
    toast.success('Partida limpiada');
  };

  const nuevaPartida = () => {
    const siguiente = partidaId + 1;
    setPartidaId(siguiente);
    setNumerosCantados(new Set());
    setHistorialLista([]);
    setUltimoNumero(null);
    toast.success(`Partida nueva #${siguiente}`);
  };

  return (
    <main className="bingo-shell">
      <header className="bingo-header">
        <div>
          {/* <p className="eyebrow">Bingo en vivo</p> */}
          <h2>Tablero de bingo</h2>
          <p className="subtitle">
            Ingresa números del 00 al 99 y observa cómo se marcan automáticamente.
          </p>
          <div className="status-row">
            <span className="status-chip">Partida #{partidaId}</span>
            <span className="status-chip">{historialLista.length} números cantados</span>
          </div>
        </div>

        <div className="header-actions">
          <button type="button" className="button-secondary" onClick={limpiarPartida}>
            Limpiar partida
          </button>
          <button type="button" className="button-primary" onClick={nuevaPartida}>
            Nueva partida
          </button>
          <button type="button" className="theme-toggle" onClick={toggleTheme}>
            {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
          </button>
        </div>
      </header>

      <section className="bingo-grid-layout">
        <div className="bingo-panel bingo-panel--main">
          <Tablero numerosCantados={numerosCantados} ultimoNumero={ultimoNumero} />
        </div>

        <aside className="bingo-panel bingo-panel--side">
          <ListaUltimos
            historialLista={historialLista}
            onAgregarNumero={controlarNuevoNumero}
            onEliminarUltimo={eliminarUltimoNumero}
          />
        </aside>
      </section>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: '18px',
            background: 'var(--surface)',
            color: 'var(--foreground)',
            boxShadow: 'var(--shadow)',
            border: '1px solid var(--border)',
          },
          success: {
            iconTheme: {
              primary: '#22c55e',
              secondary: '#ffffff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#ffffff',
            },
          },
        }}
      />
    </main>
  );
}
