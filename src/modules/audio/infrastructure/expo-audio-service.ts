import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import * as Speech from "expo-speech";
import type { AudioAsset, AudioService } from "../domain/audio-service";

export class ExpoAudioService implements AudioService {
  private player: ReturnType<typeof createAudioPlayer> | null = null;
  private playerSubscription: { remove: () => void } | null = null;
  private speechActive = false;
  private volume = 1;

  async play(
    asset: AudioAsset,
    onComplete: () => void,
    onError: (message: string) => void,
  ): Promise<void> {
    await this.stop();
    await setAudioModeAsync({ playsInSilentMode: true });

    if (asset.source !== undefined) {
      const player = createAudioPlayer(asset.source);
      this.player = player;
      player.volume = this.volume;
      this.playerSubscription = player.addListener(
        "playbackStatusUpdate",
        (status) => {
          if (status.didJustFinish) {
            this.releasePlayer();
            onComplete();
          }
        },
      );
      player.play();
      return;
    }

    if (asset.text.trim().length === 0) {
      throw new Error(`El recurso de audio "${asset.id}" no tiene texto.`);
    }

    this.speechActive = true;
    Speech.speak(asset.text, {
      language: "es-MX",
      rate: 0.78,
      volume: this.volume,
      onDone: () => {
        this.speechActive = false;
        onComplete();
      },
      onStopped: () => {
        this.speechActive = false;
        onComplete();
      },
      onError: (cause) => {
        this.speechActive = false;
        onError(cause.message);
      },
    });
  }

  async stop(): Promise<void> {
    const stopSpeech = this.speechActive;
    this.speechActive = false;
    this.releasePlayer();
    if (stopSpeech) {
      await Speech.stop();
    }
  }

  async pause(): Promise<void> {
    if (this.player) {
      this.player.pause();
    } else if (this.speechActive) {
      await Speech.pause();
    }
  }

  async resume(): Promise<void> {
    if (this.player) {
      this.player.play();
    } else if (this.speechActive) {
      await Speech.resume();
    }
  }

  setVolume(volume: number): void {
    if (!Number.isFinite(volume) || volume < 0 || volume > 1) {
      throw new RangeError("El volumen debe estar entre 0 y 1.");
    }
    this.volume = volume;
    if (this.player) {
      this.player.volume = volume;
    }
  }

  private releasePlayer(): void {
    this.playerSubscription?.remove();
    this.playerSubscription = null;
    this.player?.remove();
    this.player = null;
  }
}
