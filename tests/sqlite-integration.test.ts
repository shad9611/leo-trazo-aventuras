import type { SQLiteDatabase } from "expo-sqlite";
import { migrateDatabase } from "../src/database/migration-runner";
import { ChildProfileSQLiteRepository } from "../src/modules/child-profile/infrastructure/child-profile-sqlite-repository";
import { ProgressSQLiteRepository } from "../src/modules/progress/infrastructure/progress-sqlite-repository";
import { SettingsSQLiteRepository } from "../src/modules/settings/infrastructure/settings-sqlite-repository";

interface NodeStatement {
  run: (...params: unknown[]) => { changes: number | bigint };
  get: (...params: unknown[]) => unknown;
  all: (...params: unknown[]) => unknown[];
}

interface NodeDatabaseSync {
  exec: (sql: string) => void;
  prepare: (sql: string) => NodeStatement;
  close: () => void;
}

const { DatabaseSync } = require("node:sqlite") as {
  DatabaseSync: new (path: string) => NodeDatabaseSync;
};

let uuidCounter = 0;
jest.mock("expo-crypto", () => ({
  randomUUID: () => `test-uuid-${(uuidCounter += 1)}`,
}));

function createInMemorySQLiteAdapter(): {
  database: SQLiteDatabase;
  raw: NodeDatabaseSync;
  close: () => void;
} {
  const raw = new DatabaseSync(":memory:");

  const adapter = {
    async execAsync(source: string): Promise<void> {
      raw.exec(source);
    },
    async runAsync(
      source: string,
      ...params: unknown[]
    ): Promise<{ changes: number }> {
      const result = raw.prepare(source).run(...params);
      return { changes: Number(result.changes) };
    },
    async getFirstAsync<T>(
      source: string,
      ...params: unknown[]
    ): Promise<T | null> {
      const row = raw.prepare(source).get(...params);
      return (row as T | undefined) ?? null;
    },
    async getAllAsync<T>(source: string, ...params: unknown[]): Promise<T[]> {
      return raw.prepare(source).all(...params) as T[];
    },
    async withTransactionAsync(task: () => Promise<void>): Promise<void> {
      raw.exec("BEGIN");
      try {
        await task();
        raw.exec("COMMIT");
      } catch (error) {
        raw.exec("ROLLBACK");
        throw error;
      }
    },
  };

  return {
    database: adapter as unknown as SQLiteDatabase,
    raw,
    close: () => raw.close(),
  };
}

describe("integración SQLite local", () => {
  let db: ReturnType<typeof createInMemorySQLiteAdapter>;

  beforeEach(async () => {
    uuidCounter = 0;
    db = createInMemorySQLiteAdapter();
    await migrateDatabase(db.database);
  });

  afterEach(() => {
    db.close();
  });

  it("ejecuta migraciones, activa foreign_keys y es idempotente", async () => {
    const version = await db.database.getFirstAsync<{ user_version: number }>(
      "PRAGMA user_version;",
    );
    const fk = await db.database.getFirstAsync<{ foreign_keys: number }>(
      "PRAGMA foreign_keys;",
    );
    const tables = await db.database.getAllAsync<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;",
    );

    expect(version?.user_version).toBe(1);
    expect(fk?.foreign_keys).toBe(1);
    expect(tables.map((t) => t.name)).toEqual(
      expect.arrayContaining([
        "app_settings",
        "child_profiles",
        "game_results",
        "learning_events",
        "learning_progress",
      ]),
    );

    await expect(migrateDatabase(db.database)).resolves.toBeUndefined();
  });

  it("gestiona CRUD de perfil infantil y rechaza actualizar un perfil inexistente", async () => {
    const profiles = new ChildProfileSQLiteRepository(db.database);
    const now = "2026-12-25T12:00:00.000Z";

    expect(await profiles.getCurrent()).toBeNull();

    await profiles.create({
      id: "child-1",
      name: "Explorador",
      birthDate: null,
      avatar: null,
      createdAt: now,
      updatedAt: now,
    });

    expect(await profiles.getCurrent()).toMatchObject({
      id: "child-1",
      name: "Explorador",
    });

    await profiles.update({
      id: "child-1",
      name: "Leo",
      birthDate: null,
      avatar: null,
      createdAt: now,
      updatedAt: "2026-12-25T12:05:00.000Z",
    });

    expect((await profiles.getCurrent())?.name).toBe("Leo");

    await expect(
      profiles.update({
        id: "missing",
        name: "Nada",
        birthDate: null,
        avatar: null,
        createdAt: now,
        updatedAt: now,
      }),
    ).rejects.toThrow("No existe el perfil infantil missing.");
  });

  it("registra eventos, agregados, duración de juegos, resumen y borrado en cascada", async () => {
    const profiles = new ChildProfileSQLiteRepository(db.database);
    const progress = new ProgressSQLiteRepository(db.database);
    const now = "2026-12-25T12:00:00.000Z";

    await profiles.create({
      id: "child-1",
      name: "Explorador",
      birthDate: null,
      avatar: null,
      createdAt: now,
      updatedAt: now,
    });

    await progress.register({
      id: "ev-1",
      childId: "child-1",
      letterId: "a",
      activityId: "trace-a",
      activityType: "trace",
      eventType: "activity_started",
      metadata: null,
      createdAt: now,
    });
    await progress.register({
      id: "ev-2",
      childId: "child-1",
      letterId: "a",
      activityId: "trace-a",
      activityType: "trace",
      eventType: "trace_completed",
      metadata: null,
      createdAt: now,
    });
    await progress.register({
      id: "ev-3",
      childId: "child-1",
      letterId: "m",
      activityId: "syllable-MA",
      activityType: "syllable-explore",
      eventType: "audio_played",
      metadata: null,
      createdAt: now,
    });
    await progress.register({
      id: "ev-4",
      childId: "child-1",
      letterId: null,
      activityId: "find-letter",
      activityType: "game",
      eventType: "activity_completed",
      metadata: null,
      durationSeconds: 18,
      createdAt: now,
    });
    await progress.register({
      id: "ev-5",
      childId: "child-1",
      letterId: null,
      activityId: "memory",
      activityType: "game",
      eventType: "activity_completed",
      metadata: null,
      createdAt: now,
    });

    const summary = await progress.getSummary("child-1");
    expect(summary).toEqual({
      activityCompletions: 2,
      audioPlayed: 1,
      tracesCompleted: 1,
      distinctLetters: 2,
      gameDurationSeconds: 18,
    });

    const aggregated = await progress.getByChild("child-1");
    const traceProgress = aggregated.find(
      (item) => item.activityType === "trace" && item.activityKey === "a",
    );
    expect(traceProgress).toMatchObject({ attempts: 1, completions: 1 });

    const gameRows = await db.database.getAllAsync<{
      game_key: string;
      duration_seconds: number | null;
    }>("SELECT game_key, duration_seconds FROM game_results ORDER BY game_key;");
    expect(gameRows).toEqual([
      { game_key: "find-letter", duration_seconds: 18 },
      { game_key: "memory", duration_seconds: null },
    ]);

    await progress.clearForChild("child-1");
    expect(await progress.getEventCount("child-1")).toBe(0);
    expect(await profiles.getCurrent()).not.toBeNull();

    await progress.register({
      id: "ev-6",
      childId: "child-1",
      letterId: "s",
      activityId: "find-letter",
      activityType: "game",
      eventType: "activity_completed",
      metadata: null,
      durationSeconds: 9,
      createdAt: now,
    });

    await profiles.delete("child-1");
    expect(await profiles.getCurrent()).toBeNull();
    expect(await progress.getEventCount("child-1")).toBe(0);
    expect(await progress.getByChild("child-1")).toEqual([]);
    const remainingGames = await db.database.getFirstAsync<{ total: number }>(
      "SELECT COUNT(*) AS total FROM game_results;",
    );
    expect(remainingGames?.total).toBe(0);
  });

  it("persiste la preferencia de sonido en app_settings", async () => {
    const settings = new SettingsSQLiteRepository(db.database);

    expect(await settings.getSoundEnabled()).toBe(true);
    await settings.setSoundEnabled(false);
    expect(await settings.getSoundEnabled()).toBe(false);
    await settings.setSoundEnabled(true);
    expect(await settings.getSoundEnabled()).toBe(true);
  });
});
