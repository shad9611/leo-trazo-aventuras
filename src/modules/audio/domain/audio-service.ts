export interface AudioAsset {
  id: string;
  text: string;
  source?: number;
}

export interface AudioService {
  play(
    asset: AudioAsset,
    onComplete: () => void,
    onError: (message: string) => void,
  ): Promise<void>;
  stop(): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  setVolume(volume: number): void;
}
