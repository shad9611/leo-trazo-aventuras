import type { SQLiteDatabase } from "expo-sqlite";
import type {
  LearningEvent,
  LearningProgress,
  LearningProgressSummary,
} from "../domain/learning-event";
import type { ProgressRepository } from "../domain/progress-repository";
import * as Crypto from "expo-crypto";

interface LearningProgressRow {
  activity_type: string;
  activity_key: string;
  attempts: number;
  completions: number;
  last_played_at: string | null;
}

interface LearningProgressSummaryRow {
  activity_completions: number;
  audio_played: number;
  traces_completed: number;
  distinct_letters: number;
}

export class ProgressSQLiteRepository implements ProgressRepository {
  constructor(private readonly database: SQLiteDatabase) {}

  async register(event: LearningEvent): Promise<void> {
    await this.database.withTransactionAsync(async () => {
      await this.database.runAsync(
        `INSERT INTO learning_events
         (id, child_id, letter_id, activity_id, event_type, metadata, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        event.id,
        event.childId,
        event.letterId,
        event.activityId,
        event.eventType,
        event.metadata,
        event.createdAt,
      );

      if (
        event.activityType === "game" &&
        event.eventType === "activity_completed"
      ) {
        await this.database.runAsync(
          `INSERT INTO game_results
           (id, child_id, game_key, duration_seconds, completed, metadata, played_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          Crypto.randomUUID(),
          event.childId,
          event.activityId,
          event.durationSeconds ?? null,
          1,
          event.metadata,
          event.createdAt,
        );
      }

      const attempts = event.eventType === "activity_started" ? 1 : 0;
      const completions =
        event.eventType === "activity_completed" ||
        event.eventType === "trace_completed"
          ? 1
          : 0;

      if (attempts > 0 || completions > 0) {
        await this.database.runAsync(
          `INSERT INTO learning_progress
           (id, child_id, activity_type, activity_key, attempts, completions, last_played_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(child_id, activity_type, activity_key) DO UPDATE SET
             attempts = learning_progress.attempts + excluded.attempts,
             completions = learning_progress.completions + excluded.completions,
             last_played_at = excluded.last_played_at,
             updated_at = excluded.updated_at`,
          Crypto.randomUUID(),
          event.childId,
          event.activityType,
          event.letterId ?? event.activityId,
          attempts,
          completions,
          event.createdAt,
          event.createdAt,
          event.createdAt,
        );
      }
    });
  }

  async getByChild(childId: string): Promise<LearningProgress[]> {
    const rows = await this.database.getAllAsync<LearningProgressRow>(
      `SELECT activity_type, activity_key, attempts, completions, last_played_at
       FROM learning_progress WHERE child_id = ? ORDER BY updated_at DESC`,
      childId,
    );

    return rows.map((row) => ({
      activityType: row.activity_type,
      activityKey: row.activity_key,
      attempts: row.attempts,
      completions: row.completions,
      lastPlayedAt: row.last_played_at,
    }));
  }

  async getEventCount(childId: string): Promise<number> {
    const row = await this.database.getFirstAsync<{ total: number }>(
      "SELECT COUNT(*) AS total FROM learning_events WHERE child_id = ?",
      childId,
    );
    return row?.total ?? 0;
  }

  async getSummary(childId: string): Promise<LearningProgressSummary> {
    const [row, gameDurationRow] = await Promise.all([
      this.database.getFirstAsync<LearningProgressSummaryRow>(
        `SELECT
           SUM(CASE WHEN event_type = 'activity_completed' THEN 1 ELSE 0 END) AS activity_completions,
           SUM(CASE WHEN event_type = 'audio_played' THEN 1 ELSE 0 END) AS audio_played,
           SUM(CASE WHEN event_type = 'trace_completed' THEN 1 ELSE 0 END) AS traces_completed,
           COUNT(DISTINCT letter_id) AS distinct_letters
         FROM learning_events WHERE child_id = ?`,
        childId,
      ),
      this.database.getFirstAsync<{ total_seconds: number | null }>(
        `SELECT COALESCE(SUM(duration_seconds), 0) AS total_seconds
         FROM game_results WHERE child_id = ?`,
        childId,
      ),
    ]);

    return {
      activityCompletions: row?.activity_completions ?? 0,
      audioPlayed: row?.audio_played ?? 0,
      tracesCompleted: row?.traces_completed ?? 0,
      distinctLetters: row?.distinct_letters ?? 0,
      gameDurationSeconds: gameDurationRow?.total_seconds ?? 0,
    };
  }

  async clearForChild(childId: string): Promise<void> {
    await this.database.withTransactionAsync(async () => {
      await this.database.runAsync(
        "DELETE FROM learning_events WHERE child_id = ?",
        childId,
      );
      await this.database.runAsync(
        "DELETE FROM learning_progress WHERE child_id = ?",
        childId,
      );
      await this.database.runAsync(
        "DELETE FROM game_results WHERE child_id = ?",
        childId,
      );
    });
  }
}
