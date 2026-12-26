import type {
  LearningEvent,
  LearningProgress,
  LearningProgressSummary,
} from "./learning-event";

export interface ProgressRepository {
  register(event: LearningEvent): Promise<void>;
  getByChild(childId: string): Promise<LearningProgress[]>;
  getEventCount(childId: string): Promise<number>;
  getSummary(childId: string): Promise<LearningProgressSummary>;
  clearForChild(childId: string): Promise<void>;
}
