import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocalSearchParams } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Page } from "../../../src/shared/components/Page";
import { Heading } from "../../../src/shared/components/Heading";
import { ContentCard } from "../../../src/shared/components/ContentCard";
import { ActionButton } from "../../../src/shared/components/ActionButton";
import { AudioButton } from "../../../src/shared/components/AudioButton";
import { useApp } from "../../../src/shared/providers/AppProvider";
import { colors } from "../../../src/shared/theme/colors";

type GameId = "find-letter" | "build-word" | "missing-syllable" | "memory";
type MemoryMode = "letters" | "animals";

interface MemoryCard {
  id: string;
  key: string;
  label: string;
  emoji?: string;
  spokenText: string;
}

interface FindLetterChallenge {
  target: string;
  targetName: string;
  options: readonly string[];
}

interface WordChallenge {
  emoji: string;
  word: string;
  spoken: string;
  distractor: string;
}

interface SyllableChallenge {
  emoji: string;
  suffix: string;
  answer: string;
  options: readonly string[];
  hint: string;
}

const gameTitles: Record<GameId, string> = {
  "find-letter": "Encuentra la letra",
  "build-word": "Construye una palabra",
  "missing-syllable": "Completa la sílaba",
  memory: "Memoria de letras y animales",
};

const letterMeta: readonly { char: string; name: string }[] = [
  { char: "A", name: "a" },
  { char: "E", name: "e" },
  { char: "I", name: "i" },
  { char: "O", name: "o" },
  { char: "U", name: "u" },
  { char: "M", name: "eme" },
  { char: "P", name: "pe" },
  { char: "S", name: "ese" },
];

const animalPool: readonly { key: string; label: string; emoji: string }[] = [
  { key: "abeja", label: "Abeja", emoji: "🐝" },
  { key: "elefante", label: "Elefante", emoji: "🐘" },
  { key: "iguana", label: "Iguana", emoji: "🦎" },
  { key: "oso", label: "Oso", emoji: "🐻" },
  { key: "oveja", label: "Oveja", emoji: "🐑" },
  { key: "pato", label: "Pato", emoji: "🦆" },
  { key: "sapo", label: "Sapo", emoji: "🐸" },
];

const easyWords: readonly WordChallenge[] = [
  { emoji: "☀️", word: "SOL", spoken: "sol", distractor: "A" },
  { emoji: "🐻", word: "OSO", spoken: "oso", distractor: "E" },
  { emoji: "🍇", word: "UVA", spoken: "uva", distractor: "M" },
];

const mediumWords: readonly WordChallenge[] = [
  { emoji: "🪑", word: "MESA", spoken: "mesa", distractor: "O" },
  { emoji: "🦆", word: "PATO", spoken: "pato", distractor: "U" },
  { emoji: "🥣", word: "SOPA", spoken: "sopa", distractor: "I" },
  { emoji: "✋", word: "MANO", spoken: "mano", distractor: "E" },
];

const baseSyllableChallenges: readonly SyllableChallenge[] = [
  {
    emoji: "✋",
    suffix: "NO",
    answer: "MA",
    options: ["MA", "PA", "SA"],
    hint: "Mano. ¿Qué sílaba falta antes de no?",
  },
  {
    emoji: "🦆",
    suffix: "TO",
    answer: "PA",
    options: ["PA", "MA", "SA"],
    hint: "Pato. ¿Qué sílaba falta antes de to?",
  },
  {
    emoji: "🐸",
    suffix: "PO",
    answer: "SA",
    options: ["SA", "PA", "MA"],
    hint: "Sapo. ¿Qué sílaba falta antes de po?",
  },
  {
    emoji: "🪑",
    suffix: "SA",
    answer: "ME",
    options: ["ME", "PE", "SE"],
    hint: "Mesa. ¿Qué sílaba falta antes de sa?",
  },
  {
    emoji: "🥣",
    suffix: "PA",
    answer: "SO",
    options: ["SO", "MO", "PO"],
    hint: "Sopa. ¿Qué sílaba falta antes de pa?",
  },
];

const MAX_MEMORY_LEVEL = 5;

function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function createFindLetterChallenge(): FindLetterChallenge {
  const ordered = shuffled(letterMeta);
  const target = ordered[0];
  const distractors = ordered.slice(1, 3).map((item) => item.char);
  return {
    target: target.char,
    targetName: target.name,
    options: shuffled([target.char, ...distractors]),
  };
}

function createWordSequence(): WordChallenge[] {
  return [...shuffled(easyWords), ...shuffled(mediumWords)];
}

function createBuildTiles(challenge: WordChallenge): string[] {
  return shuffled([...challenge.word.split(""), challenge.distractor]);
}

function createSyllableSequence(): SyllableChallenge[] {
  return shuffled(baseSyllableChallenges).map((challenge) => ({
    ...challenge,
    options: shuffled(challenge.options),
  }));
}

function createMemoryDeck(level: number, mode: MemoryMode): MemoryCard[] {
  const pairCount = Math.max(1, Math.min(MAX_MEMORY_LEVEL, level));
  if (mode === "animals") {
    const chosen = shuffled(animalPool).slice(0, pairCount);
    return shuffled(
      chosen.flatMap((animal, index) => [
        {
          id: `${animal.key}-${level}-${index}-1`,
          key: animal.key,
          label: animal.label,
          emoji: animal.emoji,
          spokenText: animal.label.toLocaleLowerCase("es"),
        },
        {
          id: `${animal.key}-${level}-${index}-2`,
          key: animal.key,
          label: animal.label,
          emoji: animal.emoji,
          spokenText: animal.label.toLocaleLowerCase("es"),
        },
      ]),
    );
  }

  const chosen = shuffled(letterMeta).slice(0, pairCount);
  return shuffled(
    chosen.flatMap((letter, index) => [
      {
        id: `${letter.char}-${level}-${index}-1`,
        key: letter.char,
        label: letter.char,
        spokenText: letter.name,
      },
      {
        id: `${letter.char}-${level}-${index}-2`,
        key: letter.char,
        label: letter.char,
        spokenText: letter.name,
      },
    ]),
  );
}

export default function GameScreen() {
  const { height, width } = useWindowDimensions();
  const compactLandscape = width > height && height < 700;
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const isKnownGame = Boolean(gameId && Object.hasOwn(gameTitles, gameId));
  const title = isKnownGame
    ? gameTitles[gameId as GameId]
    : "Juego no disponible";
  const { dependencies, profile, soundEnabled } = useApp();
  const profileId = profile?.id;

  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const [findChallenge, setFindChallenge] = useState<FindLetterChallenge>(() =>
    createFindLetterChallenge(),
  );

  const [wordSequence] = useState<WordChallenge[]>(() => createWordSequence());
  const [wordLevel, setWordLevel] = useState(0);
  const [buildLetters, setBuildLetters] = useState<string[]>(() =>
    createBuildTiles(wordSequence[0]),
  );
  const [selected, setSelected] = useState<string[]>([]);

  const [syllableSequence] = useState<SyllableChallenge[]>(() =>
    createSyllableSequence(),
  );
  const [syllableLevel, setSyllableLevel] = useState(0);

  const [memoryMode, setMemoryMode] = useState<MemoryMode>("letters");
  const [memoryLevel, setMemoryLevel] = useState(1);
  const [cards, setCards] = useState<MemoryCard[]>(() =>
    createMemoryDeck(1, "letters"),
  );
  const [matchedCards, setMatchedCards] = useState<string[]>([]);
  const [flippedCards, setFlippedCards] = useState<string[]>([]);

  const completedRef = useRef(false);
  const startedAtRef = useRef<number | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentWord = wordSequence[wordLevel];
  const currentSyllable = syllableSequence[syllableLevel];
  const hasNextWordLevel =
    gameId === "build-word" && wordLevel < wordSequence.length - 1;
  const hasNextMemoryLevel =
    gameId === "memory" && memoryLevel < MAX_MEMORY_LEVEL;
  const hasNextSyllableLevel =
    gameId === "missing-syllable" &&
    syllableLevel < syllableSequence.length - 1;

  const clearResetTimer = useCallback(() => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearResetTimer, [clearResetTimer]);

  useEffect(() => {
    if (!profileId || !gameId || !isKnownGame) return;
    startedAtRef.current = Date.now();
    completedRef.current = false;
    void dependencies.registerLearningEvent
      .execute({
        childId: profileId,
        activityId: gameId,
        activityType: "game",
        eventType: "activity_started",
      })
      .catch((cause: unknown) =>
        setError(
          cause instanceof Error
            ? cause.message
            : "No se pudo guardar el inicio del juego.",
        ),
      );
  }, [dependencies, gameId, isKnownGame, profileId]);

  const finishGame = useCallback(async () => {
    if (!profile || !gameId || completedRef.current) return;
    completedRef.current = true;
    const durationSeconds =
      startedAtRef.current !== null
        ? Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
        : null;
    try {
      await dependencies.registerLearningEvent.execute({
        childId: profile.id,
        activityId: gameId,
        activityType: "game",
        eventType: "activity_completed",
        durationSeconds,
      });
      setCompleted(true);
      setFeedback("¡Qué buena aventura! Puedes continuar al siguiente reto.");
    } catch (cause) {
      completedRef.current = false;
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar el resultado.",
      );
    }
  }, [dependencies, gameId, profile]);

  const recordAudio = useCallback(async () => {
    if (!profile || !gameId) return;
    await dependencies.registerLearningEvent.execute({
      childId: profile.id,
      activityId: gameId,
      activityType: "game",
      eventType: "audio_played",
    });
  }, [dependencies, gameId, profile]);

  const answer = useCallback(
    (value: string, expected: string) => {
      if (completedRef.current) return;
      if (value === expected) {
        setFeedback("¡Lo encontraste! Muy bien.");
        void finishGame();
      } else {
        setFeedback(
          "¡Gracias por intentarlo! Escucha la pista y prueba otra vez.",
        );
      }
    },
    [finishGame],
  );

  const selectBuildLetter = useCallback(
    (letter: string) => {
      if (completedRef.current || selected.length >= currentWord.word.length) {
        return;
      }
      const next = [...selected, letter];
      setSelected(next);
      if (next.length === currentWord.word.length) {
        if (next.join("") === currentWord.word) {
          setFeedback(`¡Excelente! Formaste ${currentWord.word}.`);
          void finishGame();
        } else {
          setFeedback(
            "¡Gracias por intentarlo! Escucha la pista y prueba otra vez.",
          );
          clearResetTimer();
          resetTimerRef.current = setTimeout(() => {
            setSelected([]);
            resetTimerRef.current = null;
          }, 900);
        }
      }
    },
    [clearResetTimer, currentWord.word, finishGame, selected],
  );

  const speakCard = useCallback(
    (text: string) => {
      if (!soundEnabled) return;
      void dependencies.audioService.play(
        { id: `memory-${text}`, text },
        () => {},
        () => {},
      );
    },
    [dependencies.audioService, soundEnabled],
  );

  const chooseMemoryCard = useCallback(
    (card: MemoryCard) => {
      if (
        flippedCards.length === 2 ||
        flippedCards.includes(card.id) ||
        matchedCards.includes(card.id)
      ) {
        return;
      }
      speakCard(card.spokenText);
      const next = [...flippedCards, card.id];
      setFlippedCards(next);
      if (next.length < 2) return;

      const first = cards.find((item) => item.id === next[0]);
      const second = cards.find((item) => item.id === next[1]);
      if (first?.key === second?.key) {
        const matches = [...matchedCards, ...next];
        setMatchedCards(matches);
        setFlippedCards([]);
        setFeedback(`¡Pareja encontrada: ${card.label}!`);
        if (matches.length === cards.length) void finishGame();
        return;
      }

      clearResetTimer();
      resetTimerRef.current = setTimeout(() => {
        setFlippedCards([]);
        resetTimerRef.current = null;
      }, 850);
    },
    [cards, clearResetTimer, finishGame, flippedCards, matchedCards, speakCard],
  );

  const startNextFindLetter = () => {
    setFindChallenge(createFindLetterChallenge());
    setCompleted(false);
    setFeedback(null);
    completedRef.current = false;
    startedAtRef.current = Date.now();
  };

  const advanceWordLevel = () => {
    const nextLevel = Math.min(wordSequence.length - 1, wordLevel + 1);
    setWordLevel(nextLevel);
    setBuildLetters(createBuildTiles(wordSequence[nextLevel]));
    setSelected([]);
    setCompleted(false);
    setFeedback(null);
    completedRef.current = false;
    startedAtRef.current = Date.now();
  };

  const advanceSyllableLevel = () => {
    const nextLevel = Math.min(syllableSequence.length - 1, syllableLevel + 1);
    setSyllableLevel(nextLevel);
    setCompleted(false);
    setFeedback(null);
    completedRef.current = false;
    startedAtRef.current = Date.now();
  };

  const resetMemory = (nextLevel: number, nextMode: MemoryMode) => {
    clearResetTimer();
    setMemoryMode(nextMode);
    setMemoryLevel(nextLevel);
    setCards(createMemoryDeck(nextLevel, nextMode));
    setMatchedCards([]);
    setFlippedCards([]);
    setCompleted(false);
    setFeedback(null);
    completedRef.current = false;
    startedAtRef.current = Date.now();
  };

  if (!isKnownGame) {
    return (
      <Page>
        <Heading>Este juego no está disponible.</Heading>
      </Page>
    );
  }

  return (
    <Page>
      <Heading>{title}</Heading>
      <ContentCard>
        {gameId === "find-letter" ? (
          <View style={[styles.game, compactLandscape && styles.landscapeGame]}>
            <View
              style={[
                styles.gamePanel,
                compactLandscape && styles.landscapePanel,
              ]}
            >
              <Text
                style={[
                  styles.instruction,
                  compactLandscape && styles.landscapeInstruction,
                ]}
              >
                ¿Dónde está la letra {findChallenge.target}?
              </Text>
              <AudioButton
                label="Escuchar la pista"
                text={`Encuentra la letra ${findChallenge.targetName}.`}
                onPlayed={recordAudio}
              />
            </View>
            <View
              style={[
                styles.gamePanel,
                compactLandscape && styles.landscapePanel,
              ]}
            >
              <View style={styles.options}>
                {findChallenge.options.map((letter) => (
                  <Pressable
                    key={letter}
                    onPress={() => answer(letter, findChallenge.target)}
                    style={[
                      styles.option,
                      compactLandscape && styles.landscapeOption,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        compactLandscape && styles.landscapeOptionText,
                      ]}
                    >
                      {letter}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        ) : null}

        {gameId === "build-word" ? (
          <View style={[styles.game, compactLandscape && styles.landscapeGame]}>
            <View
              style={[
                styles.gamePanel,
                compactLandscape && styles.landscapePanel,
              ]}
            >
              <Text style={styles.levelBadge}>
                Palabra {wordLevel + 1} de {wordSequence.length}
              </Text>
              <Text
                style={[
                  styles.instruction,
                  compactLandscape && styles.landscapeInstruction,
                ]}
              >
                {currentWord.emoji} Forma la palabra “{currentWord.word}”
                tocando sus letras.
              </Text>
              <AudioButton
                label="Escuchar la instrucción"
                text={`Forma la palabra ${currentWord.spoken}.`}
                onPlayed={recordAudio}
              />
            </View>
            <View
              style={[
                styles.gamePanel,
                compactLandscape && styles.landscapePanel,
              ]}
            >
              <Text
                style={[
                  styles.formed,
                  compactLandscape && styles.landscapeFormed,
                ]}
              >
                {selected.join(" ") || "Toca las letras de la palabra"}
              </Text>
              <View style={styles.options}>
                {buildLetters.map((letter, index) => (
                  <Pressable
                    key={`${wordLevel}-${letter}-${index}`}
                    onPress={() => selectBuildLetter(letter)}
                    style={[
                      styles.option,
                      compactLandscape && styles.landscapeOption,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        compactLandscape && styles.landscapeOptionText,
                      ]}
                    >
                      {letter}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <ActionButton
                label="Empezar de nuevo"
                variant="secondary"
                onPress={() => {
                  clearResetTimer();
                  setSelected([]);
                  setFeedback(null);
                }}
              />
            </View>
          </View>
        ) : null}

        {gameId === "missing-syllable" ? (
          <View style={[styles.game, compactLandscape && styles.landscapeGame]}>
            <View
              style={[
                styles.gamePanel,
                compactLandscape && styles.landscapePanel,
              ]}
            >
              <Text style={styles.levelBadge}>
                Nivel {syllableLevel + 1} de {syllableSequence.length}
              </Text>
              <Text
                style={[
                  styles.instruction,
                  compactLandscape && styles.landscapeInstruction,
                ]}
              >
                {currentSyllable.emoji} ¿Qué sílaba falta?
              </Text>
              <Text
                style={[
                  styles.formed,
                  compactLandscape && styles.landscapeFormed,
                ]}
              >
                ___ + {currentSyllable.suffix}
              </Text>
              <AudioButton
                label="Escuchar la pista"
                text={currentSyllable.hint}
                onPlayed={recordAudio}
              />
            </View>
            <View
              style={[
                styles.gamePanel,
                compactLandscape && styles.landscapePanel,
              ]}
            >
              <View style={styles.options}>
                {currentSyllable.options.map((syllable) => (
                  <Pressable
                    key={`${syllableLevel}-${syllable}`}
                    onPress={() => answer(syllable, currentSyllable.answer)}
                    style={[
                      styles.option,
                      compactLandscape && styles.landscapeOption,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        compactLandscape && styles.landscapeOptionText,
                      ]}
                    >
                      {syllable}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        ) : null}

        {gameId === "memory" ? (
          <View style={[styles.game, compactLandscape && styles.landscapeGame]}>
            <View
              style={[
                styles.gamePanel,
                compactLandscape && styles.landscapePanel,
              ]}
            >
              <View style={styles.modeRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => resetMemory(1, "letters")}
                  style={[
                    styles.modeButton,
                    memoryMode === "letters" && styles.modeActive,
                  ]}
                >
                  <Text style={styles.modeText}>ABC Letras</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => resetMemory(1, "animals")}
                  style={[
                    styles.modeButton,
                    memoryMode === "animals" && styles.modeActive,
                  ]}
                >
                  <Text style={styles.modeText}>🐾 Animales</Text>
                </Pressable>
              </View>
              <Text style={styles.levelBadge}>
                Nivel {memoryLevel} de {MAX_MEMORY_LEVEL} ({memoryLevel}{" "}
                {memoryLevel === 1 ? "pareja" : "parejas"})
              </Text>
              <AudioButton
                label="Escuchar la instrucción"
                text={
                  memoryMode === "animals"
                    ? "Encuentra las parejas de animales y escucha su nombre."
                    : "Encuentra las parejas de letras."
                }
                onPlayed={recordAudio}
              />
            </View>
            <View
              style={[
                styles.gamePanel,
                compactLandscape && styles.landscapePanel,
              ]}
            >
              <View style={styles.memoryGrid}>
                {cards.map((card) => {
                  const open =
                    flippedCards.includes(card.id) ||
                    matchedCards.includes(card.id);
                  return (
                    <Pressable
                      key={card.id}
                      accessibilityLabel={
                        open ? card.label : "Carta boca abajo"
                      }
                      onPress={() => chooseMemoryCard(card)}
                      style={[
                        styles.memoryCard,
                        compactLandscape && styles.landscapeMemoryCard,
                        open && styles.memoryOpen,
                      ]}
                    >
                      {open ? (
                        card.emoji ? (
                          <View style={styles.animalCardContent}>
                            <Text style={styles.animalEmoji}>{card.emoji}</Text>
                            <Text style={styles.animalLabel}>{card.label}</Text>
                          </View>
                        ) : (
                          <Text
                            style={[
                              styles.optionText,
                              compactLandscape && styles.landscapeOptionText,
                            ]}
                          >
                            {card.label}
                          </Text>
                        )
                      ) : (
                        <Text
                          style={[
                            styles.optionText,
                            compactLandscape && styles.landscapeOptionText,
                          ]}
                        >
                          ?
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        ) : null}
      </ContentCard>

      {feedback ? (
        <Text accessibilityLiveRegion="polite" style={styles.feedback}>
          {feedback}
        </Text>
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      {completed ? (
        <View style={styles.nextActions}>
          {gameId === "find-letter" ? (
            <ActionButton label="Otra letra" onPress={startNextFindLetter} />
          ) : null}
          {hasNextWordLevel ? (
            <ActionButton
              label="Siguiente palabra"
              onPress={advanceWordLevel}
            />
          ) : null}
          {hasNextMemoryLevel ? (
            <ActionButton
              label={`Siguiente nivel (${memoryLevel + 1} parejas)`}
              onPress={() => resetMemory(memoryLevel + 1, memoryMode)}
            />
          ) : null}
          {hasNextSyllableLevel ? (
            <ActionButton
              label="Siguiente sílaba"
              onPress={advanceSyllableLevel}
            />
          ) : null}
          <Link href="/(child)/games" asChild>
            <ActionButton
              label="Elegir otro juego"
              variant={
                gameId === "find-letter" ||
                hasNextWordLevel ||
                hasNextMemoryLevel ||
                hasNextSyllableLevel
                  ? "secondary"
                  : "primary"
              }
            />
          </Link>
        </View>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  game: { alignItems: "center", gap: 18 },
  landscapeGame: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  gamePanel: { width: "100%", alignItems: "center", gap: 12 },
  landscapePanel: { flex: 1, width: undefined },
  modeRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  modeButton: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.cyan,
    backgroundColor: colors.surfaceElevated,
    justifyContent: "center",
    alignItems: "center",
  },
  modeActive: {
    backgroundColor: colors.cyan,
  },
  modeText: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: "800",
  },
  levelBadge: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
  },
  nextActions: { gap: 10 },
  instruction: {
    color: colors.textPrimary,
    textAlign: "center",
    fontSize: 21,
    fontWeight: "700",
  },
  landscapeInstruction: { fontSize: 16 },
  options: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
  },
  option: {
    width: 82,
    height: 82,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    backgroundColor: colors.cyan,
  },
  optionText: { color: colors.navy, fontSize: 32, fontWeight: "900" },
  landscapeOption: { width: 64, height: 64, borderRadius: 16 },
  landscapeOptionText: { fontSize: 24 },
  formed: {
    minHeight: 50,
    color: colors.primary,
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  landscapeFormed: { minHeight: 34, fontSize: 17 },
  memoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  memoryCard: {
    width: "28%",
    minWidth: 82,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cyan,
    borderRadius: 18,
    padding: 4,
  },
  landscapeMemoryCard: { minWidth: 56 },
  memoryOpen: { backgroundColor: colors.surfaceElevated },
  animalCardContent: { alignItems: "center", justifyContent: "center", gap: 2 },
  animalEmoji: { fontSize: 32 },
  animalLabel: {
    color: colors.navy,
    fontSize: 11,
    fontWeight: "800",
    textAlign: "center",
  },
  feedback: {
    color: colors.success,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  error: { color: colors.error, textAlign: "center" },
});
