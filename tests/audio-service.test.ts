jest.mock("expo-audio", () => ({
  createAudioPlayer: jest.fn(),
  setAudioModeAsync: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("expo-speech", () => ({
  speak: jest.fn(),
  stop: jest.fn().mockResolvedValue(undefined),
  pause: jest.fn().mockResolvedValue(true),
  resume: jest.fn().mockResolvedValue(true),
}));

import * as Speech from "expo-speech";
import { ExpoAudioService } from "../src/modules/audio/infrastructure/expo-audio-service";

describe("servicio de audio", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("usa voz local de español como fallback y controla el volumen", async () => {
    const service = new ExpoAudioService();
    const onComplete = jest.fn();
    const onError = jest.fn();
    service.setVolume(0.6);

    await service.play({ id: "phoneme-m", text: "eme" }, onComplete, onError);

    expect(Speech.speak).toHaveBeenCalledWith(
      "eme",
      expect.objectContaining({ language: "es-MX", volume: 0.6 }),
    );
    await service.pause();
    await service.resume();
    expect(Speech.pause).toHaveBeenCalledTimes(1);
    expect(Speech.resume).toHaveBeenCalledTimes(1);

    const options = jest.mocked(Speech.speak).mock.calls[0]?.[1];
    options?.onDone?.();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
    expect(() => service.setVolume(1.1)).toThrow(RangeError);
  });
});
