"use client";
import { useEffect } from "react";
import toast from "react-hot-toast";
import Avisos, { avisarConDeshacer } from "@/components/Avisos";
import InicioBingo from "@/components/InicioBingo";
import Operador from "@/components/Operador";
import ResumenBingo from "@/components/ResumenBingo";
import Visor from "@/components/Visor";
import { ESTADO_INICIAL, crearBingo } from "@/lib/juego.mjs";
import { guardarEstado } from "@/lib/juegoStorage.mjs";
import { useEstadoJuego, useTema, useVista } from "@/lib/hooks";

export default function JuegoPage() {
  const estado = useEstadoJuego();
  const vista = useVista();
  // Suscribirse al tema registra el listener que aplica los cambios hechos en otra ventana
  // (por ejemplo, el operador pasa a modo oscuro y el visor del proyector lo sigue).
  useTema();

  useEffect(() => {
    if (vista === "operador") {
      document.title = estado?.nombre ? `${estado.nombre} · Bingo` : "Bingo";
    }
  }, [vista, estado?.nombre]);

  // Mientras se hidrata todavía no se leyó lo guardado: no mostramos nada para evitar
  // que aparezca un instante la pantalla de inicio.
  if (estado === null || vista === null) {
    return <main className="bingo-shell" />;
  }

  if (vista === "visor") {
    return <Visor estado={estado} />;
  }

  const crear = (datos: { nombre: string; fecha: string | null }) => {
    const resultado = crearBingo(datos);
    if (!resultado.ok) {
      toast.error(resultado.error);
      return;
    }
    guardarEstado(resultado.estado);
    toast.success(`¡Comenzó "${resultado.estado.nombre}"! Partida #1`);
  };

  const empezarDeNuevo = () => {
    guardarEstado(ESTADO_INICIAL);
    avisarConDeshacer("Se cerró el resumen del bingo", estado);
  };

  return (
    <main className="bingo-shell">
      {estado.nombre === null ? (
        <InicioBingo onCrear={crear} />
      ) : estado.terminado ? (
        <ResumenBingo estado={estado} onNuevoBingo={empezarDeNuevo} />
      ) : (
        <Operador estado={estado} />
      )}
      <Avisos />
    </main>
  );
}
