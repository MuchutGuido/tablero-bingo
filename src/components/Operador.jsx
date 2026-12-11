'use client';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Tablero from './Tablero';
import ListaUltimos from './ListaUltimos';
import ConfirmDialog from './ConfirmDialog';
import Modal from './Modal';
import BingoForm from './BingoForm';
import MenuAcciones from './MenuAcciones';
import { URL_DESCARGA_WINDOWS, esAppEscritorio } from '../lib/escritorio.mjs';
import PartidasJugadas from './PartidasJugadas';
import PartidaDetalle from './PartidaDetalle';
import { avisarConDeshacer, descartarDeshacer, iconoPapelera } from './Avisos';
import {
  agregarNumero,
  editarBingo,
  eliminarUltimo,
  formatearFecha,
  formatearNumero,
  limpiarPartida,
  nuevaPartida,
  parsearEntrada,
  terminarBingo,
  textoCantidadNumeros,
} from '@/lib/juego.mjs';
import { guardarEstado } from '@/lib/juegoStorage.mjs';
import { cambiarTema } from '@/lib/tema.mjs';
import { urlVisor, useTema, useVisorAbierto } from '@/lib/hooks';
import { cerrarVisores } from '@/lib/canalVisor.mjs';

const VENTANA_VISOR = 'bingo-visor';

/** Pantalla principal de quien carga los números durante un bingo en curso. */
export default function Operador({ estado }) {
  const tema = useTema();
  const visorAbierto = useVisorAbierto();
  // "limpiar" | "nueva" | "terminar" | null
  const [confirmacion, setConfirmacion] = useState(null);
  const [editando, setEditando] = useState(false);
  const [verPartidas, setVerPartidas] = useState(false);
  const [partidaVista, setPartidaVista] = useState(null);

  const { nombre, fecha, partidaId, historial, partidasJugadas } = estado;
  const numerosCantados = useMemo(() => new Set(historial), [historial]);
  const ultimoNumero = historial[0] ?? null;
  const cantidad = historial.length;

  const controlarNuevoNumero = (texto) => {
    const entrada = parsearEntrada(texto);
    if (!entrada.ok) {
      toast.error(entrada.error);
      return false;
    }
    const resultado = agregarNumero(estado, entrada.numero);
    if (!resultado.ok) {
      toast.error(resultado.error);
      return false;
    }
    descartarDeshacer();
    guardarEstado(resultado.estado);
    toast.success(`Número ${formatearNumero(entrada.numero)} agregado`);
    return true;
  };

  const eliminarUltimoNumero = () => {
    const resultado = eliminarUltimo(estado);
    if (!resultado.ok) {
      toast.error(resultado.error);
      return;
    }
    guardarEstado(resultado.estado);
    avisarConDeshacer(
      `Número ${formatearNumero(resultado.eliminado)} eliminado`,
      estado,
      iconoPapelera,
    );
  };

  const pedirNuevaPartida = () => {
    if (cantidad === 0) {
      toast.error('La partida actual todavía no tiene números.');
      return;
    }
    setConfirmacion('nueva');
  };

  const pedirLimpiar = () => {
    if (cantidad === 0) {
      toast('La partida ya está vacía.');
      return;
    }
    setConfirmacion('limpiar');
  };

  const aceptarConfirmacion = () => {
    const accion = confirmacion;
    setConfirmacion(null);

    if (accion === 'limpiar') {
      guardarEstado(limpiarPartida(estado));
      avisarConDeshacer(`Partida #${partidaId} limpiada`, estado);
      return;
    }

    const resultado = accion === 'nueva' ? nuevaPartida(estado) : terminarBingo(estado);
    if (!resultado.ok) {
      toast.error(resultado.error);
      return;
    }
    guardarEstado(resultado.estado);
    avisarConDeshacer(
      accion === 'nueva' ? `Empezó la partida #${resultado.estado.partidaId}` : 'Bingo terminado',
      estado,
    );
  };

  const guardarEdicion = (datos) => {
    const resultado = editarBingo(estado, datos);
    if (!resultado.ok) {
      toast.error(resultado.error);
      return;
    }
    guardarEstado(resultado.estado);
    setEditando(false);
    toast.success('Datos del bingo actualizados');
  };

  const cerrarVisor = async () => {
    const cerrado = await cerrarVisores();
    if (!cerrado) {
      toast.error('El navegador no deja cerrar el visor desde acá. Cerrá su pestaña o ventana manualmente.');
    }
  };

  const abrirVisor = () => {
    const ventana = window.open(urlVisor(), VENTANA_VISOR, 'popup,width=1280,height=720');
    if (ventana) {
      ventana.focus();
    } else {
      toast.error('El navegador bloqueó la ventana del visor. Permití las ventanas emergentes para este sitio.');
    }
  };

  const confirmaciones = {
    nueva: {
      titulo: `¿Terminar la partida #${partidaId}?`,
      mensaje: `La partida #${partidaId} (${textoCantidadNumeros(cantidad)}) se guarda en el historial y empieza la partida #${partidaId + 1}.`,
      textoConfirmar: `Empezar partida #${partidaId + 1}`,
      peligroso: false,
    },
    limpiar: {
      titulo: `¿Limpiar la partida #${partidaId}?`,
      mensaje: `Se van a borrar ${cantidad === 1 ? 'el número cantado' : `los ${cantidad} números cantados`} de la partida actual, sin guardarlos en el historial. Vas a poder deshacerlo durante unos segundos.`,
      textoConfirmar: 'Limpiar',
      peligroso: true,
    },
    terminar: {
      titulo: `¿Terminar "${nombre}"?`,
      mensaje:
        cantidad > 0
          ? `La partida #${partidaId} se guarda y se muestra el resumen del bingo.`
          : 'Se muestra el resumen del bingo con las partidas jugadas.',
      textoConfirmar: 'Terminar bingo',
      peligroso: true,
    },
  };
  const confirmacionActual = confirmacion ? confirmaciones[confirmacion] : null;

  return (
    <>
      <div className="operador">
        <header className="bingo-header">
          <div className="header-info">
            <h1 className="bingo-title">{nombre}</h1>
            <p className="subtitle">
              {fecha ? `${formatearFecha(fecha)} · ` : ''}Partida #{partidaId}
            </p>
          </div>

          <div className="header-actions">
            <button type="button" className="button-secondary" onClick={() => setVerPartidas(true)}>
              Partidas jugadas ({partidasJugadas.length})
            </button>
            <button
              type="button"
              className="button-secondary"
              onClick={visorAbierto ? cerrarVisor : abrirVisor}
            >
              {visorAbierto ? 'Cerrar visor' : 'Abrir visor'}
            </button>
            <button type="button" className="button-primary" onClick={pedirNuevaPartida}>
              Nueva partida
            </button>
            <MenuAcciones
              items={[
                { texto: 'Editar nombre y fecha', onClick: () => setEditando(true) },
                { texto: 'Limpiar partida actual', onClick: pedirLimpiar },
                {
                  texto: tema === 'dark' ? 'Modo claro' : 'Modo oscuro',
                  onClick: () => cambiarTema(tema === 'dark' ? 'light' : 'dark'),
                },
                ...(esAppEscritorio()
                  ? []
                  : [{ texto: 'Descargar app para Windows', onClick: () => window.open(URL_DESCARGA_WINDOWS, '_blank', 'noopener') }]),
                { texto: 'Terminar bingo', onClick: () => setConfirmacion('terminar'), peligroso: true },
              ]}
            />
          </div>
        </header>

        <section className="bingo-grid-layout">
          <div className="bingo-panel bingo-panel--main">
            <Tablero numerosCantados={numerosCantados} ultimoNumero={ultimoNumero} />
          </div>

          <aside className="bingo-panel bingo-panel--side">
            <ListaUltimos
              partidaId={partidaId}
              historialLista={historial}
              onAgregarNumero={controlarNuevoNumero}
              onEliminarUltimo={eliminarUltimoNumero}
            />
          </aside>
        </section>
      </div>

      <ConfirmDialog
        abierto={confirmacionActual !== null}
        titulo={confirmacionActual?.titulo ?? ''}
        mensaje={confirmacionActual?.mensaje ?? ''}
        textoConfirmar={confirmacionActual?.textoConfirmar ?? ''}
        peligroso={confirmacionActual?.peligroso ?? true}
        onConfirmar={aceptarConfirmacion}
        onCancelar={() => setConfirmacion(null)}
      />

      <Modal abierto={editando} titulo="Editar bingo" onCerrar={() => setEditando(false)}>
        <BingoForm
          nombreInicial={nombre}
          fechaInicial={fecha ?? ''}
          textoEnviar="Guardar"
          onEnviar={guardarEdicion}
          onCancelar={() => setEditando(false)}
        />
      </Modal>

      <Modal abierto={verPartidas} titulo="Partidas jugadas" onCerrar={() => setVerPartidas(false)}>
        {partidasJugadas.length > 0 ? (
          <PartidasJugadas partidas={partidasJugadas} onVer={setPartidaVista} />
        ) : (
          <p className="modal__message">
            Todavía no terminó ninguna partida. Cuando empieces la partida #{partidaId + 1}, la #
            {partidaId} va a aparecer acá.
          </p>
        )}
        <div className="modal__actions">
          <button type="button" className="button-primary" onClick={() => setVerPartidas(false)}>
            Cerrar
          </button>
        </div>
      </Modal>

      {/* Se abre encima de la lista de partidas (los <dialog> modales se apilan). */}
      <PartidaDetalle partida={partidaVista} onCerrar={() => setPartidaVista(null)} />
    </>
  );
}
