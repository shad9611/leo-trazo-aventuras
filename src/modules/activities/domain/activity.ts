import { z } from "zod";

const BaseActivitySchema = z.object({
  id: z.string().min(1),
  letterId: z.string().min(1),
  title: z.string().min(1),
  instruction: z.string().min(1),
  estimatedDurationSeconds: z.number().int().positive(),
  order: z.number().int().nonnegative(),
});

export const LearningActivitySchema = z.discriminatedUnion("type", [
  BaseActivitySchema.extend({
    type: z.literal("listen"),
    payload: z.object({ letterId: z.string().min(1) }),
  }),
  BaseActivitySchema.extend({
    type: z.literal("identify"),
    payload: z.object({
      target: z.string().min(1),
      choices: z.array(z.string().min(1)).min(2),
    }),
  }),
  BaseActivitySchema.extend({
    type: z.literal("match"),
    payload: z.object({ wordIds: z.array(z.string().min(1)).min(1) }),
  }),
  BaseActivitySchema.extend({
    type: z.literal("initial-sound"),
    payload: z.object({ wordIds: z.array(z.string().min(1)).min(1) }),
  }),
  BaseActivitySchema.extend({
    type: z.literal("trace"),
    payload: z.object({ letterId: z.string().min(1) }),
  }),
  BaseActivitySchema.extend({
    type: z.literal("syllable-explore"),
    payload: z.object({ syllableIds: z.array(z.string().regex(/^[A-Z]{2}$/)) }),
  }),
]);

export type LearningActivity = z.infer<typeof LearningActivitySchema>;
export type ActivityType = LearningActivity["type"];
