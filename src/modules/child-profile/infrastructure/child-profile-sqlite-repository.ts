import type { SQLiteDatabase } from "expo-sqlite";
import type {
  ChildProfile,
  ChildProfileRepository,
} from "../domain/child-profile";

interface ChildProfileRow {
  id: string;
  name: string;
  birth_date: string | null;
  avatar: string | null;
  created_at: string;
  updated_at: string;
}

function mapProfile(row: ChildProfileRow): ChildProfile {
  return {
    id: row.id,
    name: row.name,
    birthDate: row.birth_date,
    avatar: row.avatar,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class ChildProfileSQLiteRepository implements ChildProfileRepository {
  constructor(private readonly database: SQLiteDatabase) {}

  async create(profile: ChildProfile): Promise<void> {
    await this.database.runAsync(
      `INSERT INTO child_profiles (id, name, birth_date, avatar, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      profile.id,
      profile.name,
      profile.birthDate,
      profile.avatar,
      profile.createdAt,
      profile.updatedAt,
    );
  }

  async getCurrent(): Promise<ChildProfile | null> {
    const row = await this.database.getFirstAsync<ChildProfileRow>(
      `SELECT id, name, birth_date, avatar, created_at, updated_at
       FROM child_profiles ORDER BY created_at ASC LIMIT 1`,
    );
    return row ? mapProfile(row) : null;
  }

  async update(profile: ChildProfile): Promise<void> {
    const result = await this.database.runAsync(
      `UPDATE child_profiles SET name = ?, birth_date = ?, avatar = ?, updated_at = ?
       WHERE id = ?`,
      profile.name,
      profile.birthDate,
      profile.avatar,
      profile.updatedAt,
      profile.id,
    );

    if (result.changes === 0) {
      throw new Error(`No existe el perfil infantil ${profile.id}.`);
    }
  }

  async delete(id: string): Promise<void> {
    await this.database.runAsync("DELETE FROM child_profiles WHERE id = ?", id);
  }
}
