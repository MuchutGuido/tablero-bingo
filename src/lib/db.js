import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'bingo.db');
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS partidas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    finalizada INTEGER DEFAULT 0,
    ganador_linea TEXT DEFAULT NULL,
    ganador_bingo TEXT DEFAULT NULL
  );

  CREATE TABLE IF NOT EXISTS numero_partidas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    partida_id INTEGER NOT NULL,
    numero INTEGER NOT NULL,
    orden_salida INTEGER NOT NULL,
    FOREIGN KEY (partida_id) REFERENCES partidas(id) ON DELETE CASCADE
  );
`);

export default db;
