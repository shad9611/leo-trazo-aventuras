import { z } from "zod";

export const LetterCategorySchema = z.enum(["vowel", "consonant"]);
export type LetterCategory = z.infer<typeof LetterCategorySchema>;

export const EducationalImageSchema = z.object({
  id: z.string().min(1),
  alt: z.string().min(1),
  emoji: z.string().min(1),
});

export const LetterWordSchema = z.object({
  id: z.string().min(1),
  word: z.string().min(1),
  image: EducationalImageSchema,
});

export const LetterContentSchema = z
  .object({
    id: z.string().regex(/^[a-z]$/),
    character: z.string().regex(/^[A-Z]$/),
    lowercase: z.string().regex(/^[a-z]$/),
    name: z.string().min(1),
    phoneme: z.string().min(1),
    category: LetterCategorySchema,
    description: z.string().min(1),
    color: z.string().regex(/^#[\da-fA-F]{6}$/),
    words: z.array(LetterWordSchema).min(1),
    syllables: z.array(z.string().regex(/^[A-Z]{2}$/)),
  })
  .superRefine((letter, context) => {
    if (
      letter.character.toLowerCase() !== letter.id ||
      letter.lowercase !== letter.id
    ) {
      context.addIssue({
        code: "custom",
        message:
          "El id, el carácter y la minúscula deben representar la misma letra.",
        path: ["id"],
      });
    }

    for (const [index, item] of letter.words.entries()) {
      const firstCharacter = item.word
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")[0];
      if (firstCharacter?.toLocaleLowerCase("es") !== letter.id) {
        context.addIssue({
          code: "custom",
          message: `La palabra "${item.word}" no comienza con el sonido objetivo.`,
          path: ["words", index, "word"],
        });
      }
    }
  });

export type LetterContent = z.infer<typeof LetterContentSchema>;
