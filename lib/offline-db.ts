import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('maslinik_offline.db');
  await initSchema(db);
  return db;
}

async function initSchema(database: SQLite.SQLiteDatabase) {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS sync_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_name TEXT NOT NULL,
      record_id TEXT NOT NULL,
      action TEXT NOT NULL CHECK(action IN ('insert', 'update', 'delete')),
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      synced INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS offline_groves (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      elevation_m REAL,
      soil_type TEXT,
      region TEXT,
      area_hectares REAL,
      updated_at TEXT NOT NULL,
      is_dirty INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS offline_trees (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      grove_id TEXT NOT NULL,
      variety TEXT,
      year_planted INTEGER,
      health_status TEXT,
      trunk_circumference_cm REAL,
      canopy_diameter_m REAL,
      notes TEXT,
      latitude REAL,
      longitude REAL,
      updated_at TEXT NOT NULL,
      is_dirty INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS offline_work_logs (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      grove_id TEXT,
      tree_id TEXT,
      work_type_id TEXT,
      work_date TEXT NOT NULL,
      duration_minutes INTEGER,
      product_used TEXT,
      dose TEXT,
      notes TEXT,
      updated_at TEXT NOT NULL,
      is_dirty INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS offline_harvests (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      grove_id TEXT NOT NULL,
      harvest_date TEXT NOT NULL,
      method TEXT,
      quantity_kg REAL,
      ripeness_index REAL,
      workers_count INTEGER,
      hours_spent REAL,
      notes TEXT,
      updated_at TEXT NOT NULL,
      is_dirty INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS photo_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      local_uri TEXT NOT NULL,
      table_name TEXT NOT NULL,
      record_id TEXT NOT NULL,
      storage_path TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      uploaded INTEGER NOT NULL DEFAULT 0,
      error TEXT
    );

    CREATE TABLE IF NOT EXISTS sync_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

export async function clearOfflineData() {
  const database = await getDatabase();
  await database.execAsync(`
    DELETE FROM offline_groves;
    DELETE FROM offline_trees;
    DELETE FROM offline_work_logs;
    DELETE FROM offline_harvests;
    DELETE FROM sync_queue;
    DELETE FROM photo_queue;
    DELETE FROM sync_meta;
  `);
}
