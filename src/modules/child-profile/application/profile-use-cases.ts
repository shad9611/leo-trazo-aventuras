import * as Crypto from "expo-crypto";
import type {
  ChildProfile,
  ChildProfileRepository,
} from "../domain/child-profile";

export class GetOrCreateChildProfile {
  constructor(private readonly profiles: ChildProfileRepository) {}

  async execute(): Promise<ChildProfile> {
    const existing = await this.profiles.getCurrent();
    if (existing) {
      return existing;
    }

    const now = new Date().toISOString();
    const profile: ChildProfile = {
      id: Crypto.randomUUID(),
      name: "Explorador",
      birthDate: null,
      avatar: null,
      createdAt: now,
      updatedAt: now,
    };
    await this.profiles.create(profile);
    return profile;
  }
}

export class UpdateChildProfile {
  constructor(private readonly profiles: ChildProfileRepository) {}

  async execute(profile: ChildProfile, name: string): Promise<ChildProfile> {
    const cleanedName = name.trim();
    if (cleanedName.length > 30) {
      throw new Error("El nombre debe tener 30 caracteres o menos.");
    }

    const updated = {
      ...profile,
      name: cleanedName || "Explorador",
      updatedAt: new Date().toISOString(),
    };
    await this.profiles.update(updated);
    return updated;
  }
}

export class DeleteChildProfile {
  constructor(private readonly profiles: ChildProfileRepository) {}

  execute(id: string): Promise<void> {
    return this.profiles.delete(id);
  }
}
