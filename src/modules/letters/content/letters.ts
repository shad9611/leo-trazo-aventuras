import { LetterContentSchema, type LetterContent } from "../domain/letter";

const words = {
  a: [
    ["abeja", "Abeja", "🐝"],
    ["arbol", "Árbol", "🌳"],
    ["avion", "Avión", "✈️"],
  ],
  e: [
    ["elefante", "Elefante", "🐘"],
    ["estrella", "Estrella", "⭐"],
    ["espejo", "Espejo", "🪞"],
  ],
  i: [
    ["iguana", "Iguana", "🦎"],
    ["isla", "Isla", "🏝️"],
    ["iman", "Imán", "🧲"],
  ],
  o: [
    ["oso", "Oso", "🐻"],
    ["ojo", "Ojo", "👁️"],
    ["oveja", "Oveja", "🐑"],
  ],
  u: [
    ["uva", "Uva", "🍇"],
    ["uno", "Uno", "1️⃣"],
    ["unicornio", "Unicornio", "🦄"],
  ],
  m: [
    ["mama", "Mamá", "👩"],
    ["mano", "Mano", "✋"],
    ["mesa", "Mesa", "🪑"],
  ],
  p: [
    ["papa", "Papá", "👨"],
    ["pato", "Pato", "🦆"],
    ["pelota", "Pelota", "⚽"],
  ],
  s: [
    ["sol", "Sol", "☀️"],
    ["sapo", "Sapo", "🐸"],
    ["sopa", "Sopa", "🥣"],
  ],
} as const;

const descriptions: Record<
  string,
  { name: string; phoneme: string; category: "vowel" | "consonant" }
> = {
  a: { name: "a", phoneme: "/a/", category: "vowel" },
  e: { name: "e", phoneme: "/e/", category: "vowel" },
  i: { name: "i", phoneme: "/i/", category: "vowel" },
  o: { name: "o", phoneme: "/o/", category: "vowel" },
  u: { name: "u", phoneme: "/u/", category: "vowel" },
  m: { name: "eme", phoneme: "/m/", category: "consonant" },
  p: { name: "pe", phoneme: "/p/", category: "consonant" },
  s: { name: "ese", phoneme: "/s/", category: "consonant" },
};

const letterColors = ["#EF79A8", "#78D1DA", "#E6AD52", "#81B98A"];
const letterIds = ["a", "e", "i", "o", "u", "m", "p", "s"] as const;

export const letters: LetterContent[] = letterIds.map((id, index) => {
  const definition = descriptions[id];
  const syllables =
    definition.category === "consonant"
      ? ["A", "E", "I", "O", "U"].map((vowel) => `${id.toUpperCase()}${vowel}`)
      : [];

  return LetterContentSchema.parse({
    id,
    character: id.toUpperCase(),
    lowercase: id,
    name: definition.name,
    phoneme: definition.phoneme,
    category: definition.category,
    description:
      definition.category === "vowel"
        ? "Escucha y explora esta vocal."
        : "Escucha el sonido de esta consonante.",
    color: letterColors[index % letterColors.length],
    words: words[id].map(([wordId, word, emoji]) => ({
      id: wordId,
      word,
      image: { id: wordId, alt: word, emoji },
    })),
    syllables,
  });
});

export function getLetterById(id: string): LetterContent | undefined {
  return letters.find((letter) => letter.id === id.toLocaleLowerCase("es"));
}

export function getNextLetterById(id: string): LetterContent | undefined {
  const index = letters.findIndex(
    (letter) => letter.id === id.toLocaleLowerCase("es"),
  );
  return index < 0 ? undefined : letters[index + 1];
}
