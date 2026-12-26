import type { SQLiteDatabase } from "expo-sqlite";
import { migrateToVersion1 } from "./migrations/001_initial";

interface Migration {
  version: number;
  up: (database: SQLiteDatabase) => Promise<void>;
}

const migrations: Migration[] = [{ version: 1, up: migrateToVersion1 }];

export async function migrateDatabase(database: SQLiteDatabase): Promise<void> {
  await database.execAsync("PRAGMA foreign_keys = ON;");
  const current = await database.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version;",
  );
  const currentVersion = current?.user_version ?? 0;

  for (const migration of migrations) {
    if (migration.version <= currentVersion) {
      continue;
    }

    await database.withTransactionAsync(async () => {
      await migration.up(database);
      await database.execAsync(`PRAGMA user_version = ${migration.version};`);
    });
  }
}
