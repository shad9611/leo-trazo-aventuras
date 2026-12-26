import type { SQLiteDatabase } from "expo-sqlite";

export async function migrateToVersion1(
  database: SQLiteDatabase,
): Promise<void> {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS child_profiles (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      birth_date TEXT,
      avatar TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS learning_progress (
      id TEXT PRIMARY KEY NOT NULL,
      child_id TEXT NOT NULL,
      activity_type TEXT NOT NULL,
      activity_key TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      completions INTEGER NOT NULL DEFAULT 0,
      last_played_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (child_id) REFERENCES child_profiles(id) ON DELETE CASCADE,
      UNIQUE(child_id, activity_type, activity_key)
    );

    CREATE TABLE IF NOT EXISTS learning_events (
      id TEXT PRIMARY KEY NOT NULL,
      child_id TEXT NOT NULL,
      letter_id TEXT,
      activity_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      metadata TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (child_id) REFERENCES child_profiles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS game_results (
      id TEXT PRIMARY KEY NOT NULL,
      child_id TEXT NOT NULL,
      game_key TEXT NOT NULL,
      duration_seconds INTEGER,
      completed INTEGER NOT NULL DEFAULT 0,
      metadata TEXT,
      played_at TEXT NOT NULL,
      FOREIGN KEY (child_id) REFERENCES child_profiles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_learning_events_child_id ON learning_events(child_id);
    CREATE INDEX IF NOT EXISTS idx_learning_events_created_at ON learning_events(created_at);
    CREATE INDEX IF NOT EXISTS idx_learning_events_activity_id ON learning_events(activity_id);
    CREATE INDEX IF NOT EXISTS idx_learning_progress_child_id ON learning_progress(child_id);
    CREATE INDEX IF NOT EXISTS idx_game_results_child_id ON game_results(child_id);
    CREATE INDEX IF NOT EXISTS idx_game_results_played_at ON game_results(played_at);
  `);
}
