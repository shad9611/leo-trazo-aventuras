export interface SyllableContent {
  id: string;
  consonant: string;
  vowel: string;
  spokenText: string;
}

const vowels = ["A", "E", "I", "O", "U"] as const;
const consonants = ["M", "P", "S"] as const;

const spokenOverrides: Record<string, string> = {
  MA: "ma",
  ME: "me",
  MI: "mi",
  MO: "mo",
  MU: "mu",
  PA: "pa",
  PE: "pe",
  PI: "pi",
  PO: "po",
  PU: "pu",
  SA: "sa",
  SE: "se",
  SI: "si",
  SO: "so",
  SU: "su",
};

export const syllables: SyllableContent[] = consonants.flatMap((consonant) =>
  vowels.map((vowel) => {
    const id = `${consonant}${vowel}`;
    return {
      id,
      consonant,
      vowel,
      spokenText: spokenOverrides[id] ?? id.toLocaleLowerCase("es"),
    };
  }),
);

export function getSyllableById(id: string): SyllableContent | undefined {
  return syllables.find(
    (syllable) => syllable.id === id.toLocaleUpperCase("es"),
  );
}
