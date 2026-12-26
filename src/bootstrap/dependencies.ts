import type { SQLiteDatabase } from "expo-sqlite";
import { ChildProfileSQLiteRepository } from "../modules/child-profile/infrastructure/child-profile-sqlite-repository";
import {
  DeleteChildProfile,
  GetOrCreateChildProfile,
  UpdateChildProfile,
} from "../modules/child-profile/application/profile-use-cases";
import { ProgressSQLiteRepository } from "../modules/progress/infrastructure/progress-sqlite-repository";
import {
  GetLearningProgress,
  RegisterLearningEvent,
  ResetLearningProgress,
} from "../modules/progress/application/progress-use-cases";
import { SettingsSQLiteRepository } from "../modules/settings/infrastructure/settings-sqlite-repository";
import {
  GetSoundPreference,
  SetSoundPreference,
} from "../modules/settings/application/settings-use-cases";
import { ExpoAudioService } from "../modules/audio/infrastructure/expo-audio-service";

export function createDependencies(database: SQLiteDatabase) {
  const profiles = new ChildProfileSQLiteRepository(database);
  const progress = new ProgressSQLiteRepository(database);
  const settings = new SettingsSQLiteRepository(database);

  return {
    getOrCreateProfile: new GetOrCreateChildProfile(profiles),
    updateProfile: new UpdateChildProfile(profiles),
    deleteChildProfile: new DeleteChildProfile(profiles),
    registerLearningEvent: new RegisterLearningEvent(progress),
    getLearningProgress: new GetLearningProgress(progress),
    resetLearningProgress: new ResetLearningProgress(progress),
    getSoundPreference: new GetSoundPreference(settings),
    setSoundPreference: new SetSoundPreference(settings),
    audioService: new ExpoAudioService(),
  };
}

export type AppDependencies = ReturnType<typeof createDependencies>;
