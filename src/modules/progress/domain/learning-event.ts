export const learningEventTypes = [
  "activity_started",
  "activity_completed",
  "answer_selected",
  "audio_played",
  "trace_completed",
] as const;

export type LearningEventType = (typeof learningEventTypes)[number];

export interface LearningEvent {
  id: string;
  childId: string;
  letterId: string | null;
  activityId: string;
  activityType: string;
  eventType: LearningEventType;
  metadata: string | null;
  durationSeconds?: number | null;
  createdAt: string;
}

export interface LearningProgress {
  activityType: string;
  activityKey: string;
  attempts: number;
  completions: number;
  lastPlayedAt: string | null;
}

export interface LearningProgressSummary {
  activityCompletions: number;
  audioPlayed: number;
  tracesCompleted: number;
  distinctLetters: number;
  gameDurationSeconds?: number;
}
