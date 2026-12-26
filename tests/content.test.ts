import { activities } from "../src/modules/activities/content/activities";
import { LearningActivitySchema } from "../src/modules/activities/domain/activity";
import {
  getNextLetterById,
  letters,
} from "../src/modules/letters/content/letters";
import { syllables } from "../src/modules/syllables/content/syllables";

describe("contenido pedagógico local", () => {
  it("incluye exactamente las ocho letras MVP y palabras que empiezan con su letra", () => {
    expect(letters.map((letter) => letter.character)).toEqual([
      "A",
      "E",
      "I",
      "O",
      "U",
      "M",
      "P",
      "S",
    ]);

    for (const letter of letters) {
      expect(letter.words).toHaveLength(3);
      for (const word of letter.words) {
        const normalized = word.word
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
        expect(normalized.startsWith(letter.id)).toBe(true);
      }
    }
  });

  it("avanza las letras en orden y termina al completar el recorrido", () => {
    expect(getNextLetterById("a")?.id).toBe("e");
    expect(getNextLetterById("p")?.id).toBe("s");
    expect(getNextLetterById("s")).toBeUndefined();
    expect(getNextLetterById("unknown")).toBeUndefined();
  });

  it("genera las quince sílabas en orden estable y sin duplicados", () => {
    expect(syllables.map((syllable) => syllable.id)).toEqual([
      "MA",
      "ME",
      "MI",
      "MO",
      "MU",
      "PA",
      "PE",
      "PI",
      "PO",
      "PU",
      "SA",
      "SE",
      "SI",
      "SO",
      "SU",
    ]);
    expect(new Set(syllables.map((syllable) => syllable.id)).size).toBe(15);
  });

  it("valida la forma específica del payload de cada tipo de actividad", () => {
    expect(activities).toHaveLength(43);
    expect(
      LearningActivitySchema.safeParse({
        id: "identify-a",
        letterId: "a",
        type: "identify",
        title: "Encuentra la A",
        instruction: "Toca la A",
        estimatedDurationSeconds: 30,
        order: 0,
        payload: { target: "A", choices: ["A", "M"] },
      }).success,
    ).toBe(true);
    expect(
      LearningActivitySchema.safeParse({
        id: "identify-a",
        letterId: "a",
        type: "identify",
        title: "Encuentra la A",
        instruction: "Toca la A",
        estimatedDurationSeconds: 30,
        order: 0,
        payload: { target: "A", wordIds: ["abeja"] },
      }).success,
    ).toBe(false);
  });
});
