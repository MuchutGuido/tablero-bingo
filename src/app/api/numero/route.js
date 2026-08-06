import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { partidaId, numero, orden } = await request.json();

    // 1. Verificamos si la partida existe
    const partidaExiste = db.prepare('SELECT id FROM partidas WHERE id = ?').get(partidaId);

    // 2. Si no existe, la creamos con ese ID específico para que no falle la Foreign Key
    if (!partidaExiste) {
      db.prepare('INSERT INTO partidas (id, finalizada) VALUES (?, 0)').run(partidaId);
    }

    // 3. Ahora que la partida sí existe con total seguridad, insertamos el número
    const stmt = db.prepare(`
      INSERT INTO numero_partidas (partida_id, numero, orden_salida) 
      VALUES (?, ?, ?)
    `);
    const info = stmt.run(partidaId, numero, orden);

    return NextResponse.json({ success: true, id: info.lastInsertRowid });

  } catch (error) {
    console.error("Error en la API de números:", error);
    return NextResponse.json(
      { success: false, error: error.message }, 
      { status: 500 }
    );
  }
}
