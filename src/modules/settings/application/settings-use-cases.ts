import type { SettingsRepository } from "../domain/settings-repository";

export class GetSoundPreference {
  constructor(private readonly settings: SettingsRepository) {}

  execute(): Promise<boolean> {
    return this.settings.getSoundEnabled();
  }
}

export class SetSoundPreference {
  constructor(private readonly settings: SettingsRepository) {}

  execute(enabled: boolean): Promise<void> {
    return this.settings.setSoundEnabled(enabled);
  }
}
