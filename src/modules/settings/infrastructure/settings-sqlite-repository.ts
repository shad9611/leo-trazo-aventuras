import type { SQLiteDatabase } from "expo-sqlite";
import type { SettingsRepository } from "../domain/settings-repository";

export class SettingsSQLiteRepository implements SettingsRepository {
  constructor(private readonly database: SQLiteDatabase) {}

  async getSoundEnabled(): Promise<boolean> {
    const setting = await this.database.getFirstAsync<{ value: string }>(
      "SELECT value FROM app_settings WHERE key = ?",
      "sound_enabled",
    );
    return setting ? setting.value === "true" : true;
  }

  async setSoundEnabled(enabled: boolean): Promise<void> {
    await this.database.runAsync(
      `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      "sound_enabled",
      String(enabled),
      new Date().toISOString(),
    );
  }
}
