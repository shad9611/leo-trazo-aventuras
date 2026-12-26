import {
  LearningActivitySchema,
  type LearningActivity,
} from "../domain/activity";
import { letters } from "../../letters/content/letters";

export const activities: LearningActivity[] = letters.flatMap((letter) => {
  const baseActivities: LearningActivity[] = [
    LearningActivitySchema.parse({
      id: `listen-${letter.id}`,
      letterId: letter.id,
      type: "listen",
      title: `Escucha la ${letter.character}`,
      instruction: `Toca para escuchar el nombre y el sonido de ${letter.character}.`,
      payload: { letterId: letter.id },
      estimatedDurationSeconds: 30,
      order: 0,
    }),
    LearningActivitySchema.parse({
      id: `identify-${letter.id}`,
      letterId: letter.id,
      type: "identify",
      title: `Encuentra la ${letter.character}`,
      instruction: `Toca la letra ${letter.character}.`,
      payload: {
        target: letter.character,
        choices: [letter.character, "A", "M", "S"].filter(
          (choice, index, all) => all.indexOf(choice) === index,
        ),
      },
      estimatedDurationSeconds: 45,
      order: 1,
    }),
    LearningActivitySchema.parse({
      id: `match-${letter.id}`,
      letterId: letter.id,
      type: "match",
      title: `Palabras con ${letter.character}`,
      instruction: `Explora las palabras que comienzan con ${letter.character}.`,
      payload: { wordIds: letter.words.map((word) => word.id) },
      estimatedDurationSeconds: 60,
      order: 2,
    }),
    LearningActivitySchema.parse({
      id: `initial-sound-${letter.id}`,
      letterId: letter.id,
      type: "initial-sound",
      title: `Escucha palabras con ${letter.character}`,
      instruction: `Toca una imagen y escucha la palabra.`,
      payload: { wordIds: letter.words.map((word) => word.id) },
      estimatedDurationSeconds: 60,
      order: 3,
    }),
    LearningActivitySchema.parse({
      id: `trace-${letter.id}`,
      letterId: letter.id,
      type: "trace",
      title: `Traza la ${letter.character}`,
      instruction: `Sigue la forma con tu dedo. ¡No hace falta hacerlo perfecto!`,
      payload: { letterId: letter.id },
      estimatedDurationSeconds: 60,
      order: 4,
    }),
  ];

  if (letter.category === "consonant") {
    baseActivities.push(
      LearningActivitySchema.parse({
        id: `syllable-explore-${letter.id}`,
        letterId: letter.id,
        type: "syllable-explore",
        title: `Explora las sílabas de ${letter.character}`,
        instruction: `Escucha cómo se combina ${letter.character} con cada vocal.`,
        payload: { syllableIds: letter.syllables },
        estimatedDurationSeconds: 60,
        order: 5,
      }),
    );
  }

  return baseActivities;
});

export function getActivityById(id: string): LearningActivity | undefined {
  return activities.find((activity) => activity.id === id);
}
