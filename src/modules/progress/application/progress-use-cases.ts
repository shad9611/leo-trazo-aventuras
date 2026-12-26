import * as Crypto from "expo-crypto";
import type {
  LearningEvent,
  LearningEventType,
  LearningProgress,
  LearningProgressSummary,
} from "../domain/learning-event";
import type { ProgressRepository } from "../domain/progress-repository";

export interface RegisterEventInput {
  childId: string;
  letterId?: string | null;
  activityId: string;
  activityType: string;
  eventType: LearningEventType;
  metadata?: Record<string, string | number | boolean>;
  durationSeconds?: number | null;
}

export class RegisterLearningEvent {
  constructor(private readonly progress: ProgressRepository) {}

  async execute(input: RegisterEventInput): Promise<void> {
    const normalizedDuration =
      typeof input.durationSeconds === "number" &&
      Number.isFinite(input.durationSeconds) &&
      input.durationSeconds >= 0
        ? Math.round(input.durationSeconds)
        : null;
    const event: LearningEvent = {
      id: Crypto.randomUUID(),
      childId: input.childId,
      letterId: input.letterId ?? null,
      activityId: input.activityId,
      activityType: input.activityType,
      eventType: input.eventType,
      metadata: input.metadata ? JSON.stringify(input.metadata) : null,
      durationSeconds: normalizedDuration,
      createdAt: new Date().toISOString(),
    };
    await this.progress.register(event);
  }
}

export class GetLearningProgress {
  constructor(private readonly progress: ProgressRepository) {}

  execute(childId: string): Promise<LearningProgress[]> {
    return this.progress.getByChild(childId);
  }

  getEventCount(childId: string): Promise<number> {
    return this.progress.getEventCount(childId);
  }

  getSummary(childId: string): Promise<LearningProgressSummary> {
    return this.progress.getSummary(childId);
  }
}

export class ResetLearningProgress {
  constructor(private readonly progress: ProgressRepository) {}

  execute(childId: string): Promise<void> {
    return this.progress.clearForChild(childId);
  }
}
