import { RegisterLearningEvent } from "../src/modules/progress/application/progress-use-cases";
import type {
  LearningEvent,
  LearningProgress,
  LearningProgressSummary,
} from "../src/modules/progress/domain/learning-event";
import type { ProgressRepository } from "../src/modules/progress/domain/progress-repository";

jest.mock("expo-crypto", () => ({ randomUUID: () => "event-test-id" }));

class InMemoryProgressRepository implements ProgressRepository {
  registered: LearningEvent[] = [];

  async register(event: LearningEvent): Promise<void> {
    this.registered.push(event);
  }

  async getByChild(): Promise<LearningProgress[]> {
    return [];
  }

  async getEventCount(): Promise<number> {
    return this.registered.length;
  }

  async getSummary(): Promise<LearningProgressSummary> {
    return {
      activityCompletions: 0,
      audioPlayed: 0,
      tracesCompleted: 0,
      distinctLetters: 0,
    };
  }

  async clearForChild(): Promise<void> {
    this.registered = [];
  }
}

describe("registro de eventos de aprendizaje", () => {
  it("genera ids y fechas UTC y conserva solo metadatos declarados", async () => {
    const repository = new InMemoryProgressRepository();
    const useCase = new RegisterLearningEvent(repository);

    await useCase.execute({
      childId: "child-1",
      letterId: "m",
      activityId: "identify-m",
      activityType: "identify",
      eventType: "answer_selected",
      metadata: { selection: "M" },
    });

    expect(repository.registered[0]).toMatchObject({
      id: "event-test-id",
      childId: "child-1",
      letterId: "m",
      activityId: "identify-m",
      eventType: "answer_selected",
      metadata: '{"selection":"M"}',
      durationSeconds: null,
    });
    expect(repository.registered[0].createdAt).toMatch(/Z$/);
  });

  it("normaliza durationSeconds válidos y descarta valores inválidos", async () => {
    const repository = new InMemoryProgressRepository();
    const useCase = new RegisterLearningEvent(repository);

    await useCase.execute({
      childId: "child-1",
      activityId: "find-letter",
      activityType: "game",
      eventType: "activity_completed",
      durationSeconds: 12.6,
    });
    await useCase.execute({
      childId: "child-1",
      activityId: "memory",
      activityType: "game",
      eventType: "activity_completed",
      durationSeconds: -3,
    });

    expect(repository.registered[0].durationSeconds).toBe(13);
    expect(repository.registered[1].durationSeconds).toBeNull();
  });
});
