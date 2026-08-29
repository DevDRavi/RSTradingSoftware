import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

const DB_PATH = path.resolve(process.cwd(), 'iisis_analogs.db');

export function getDb() {
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = OFF;');

  // Drop all legacy tables that are no longer needed
  db.exec(`
    DROP TABLE IF EXISTS oem_numbers;
    DROP TABLE IF EXISTS articles;
    DROP TABLE IF EXISTS sync_history;
    DROP TABLE IF EXISTS analogs;
    DROP TABLE IF EXISTS fetch_history;
    DROP TABLE IF EXISTS products;
    DROP TABLE IF EXISTS manufacturers;
  `);

  db.exec('PRAGMA foreign_keys = ON;');

  // Only the countries table remains
  db.exec(`
    CREATE TABLE IF NOT EXISTS countries (
      id INTEGER PRIMARY KEY,
      cou_code TEXT NOT NULL,
      country_name TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_countries_id ON countries(id);
  `);

  return db;
}

export function upsertCountries(countries) {
  let db;
  try {
    db = getDb();
    const stmt = db.prepare(
      'INSERT OR REPLACE INTO countries (id, cou_code, country_name) VALUES (?, ?, ?)'
    );
    let inserted = 0;
    for (const c of countries) {
      stmt.run(c.id, c.couCode, c.countryName);
      inserted++;
    }
    return { inserted };
  } finally {
    if (db) db.close();
  }
}

export function getCountries() {
  let db;
  try {
    db = getDb();
    return db
      .prepare(
        'SELECT id, cou_code as couCode, country_name as countryName FROM countries ORDER BY country_name ASC'
      )
      .all();
  } finally {
    if (db) db.close();
  }
}

export function getCountryCount() {
  let db;
  try {
    db = getDb();
    return db.prepare('SELECT COUNT(*) as c FROM countries').get()?.c || 0;
  } finally {
    if (db) db.close();
  }
}