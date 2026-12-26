import { useCallback, useState } from "react";
import { Link, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getLetterById } from "../../../src/modules/letters/content/letters";
import { Page } from "../../../src/shared/components/Page";
import { Heading } from "../../../src/shared/components/Heading";
import { ContentCard } from "../../../src/shared/components/ContentCard";
import { ActionButton } from "../../../src/shared/components/ActionButton";
import { AudioButton } from "../../../src/shared/components/AudioButton";
import { useApp } from "../../../src/shared/providers/AppProvider";
import { colors } from "../../../src/shared/theme/colors";

export default function LetterDetailScreen() {
  const { letterId } = useLocalSearchParams<{ letterId: string }>();
  const letter = getLetterById(letterId ?? "");
  const { dependencies, profile, soundEnabled } = useApp();
  const [error, setError] = useState<string | null>(null);

  const logAudio = useCallback(async () => {
    if (!profile || !letter) return;
    await dependencies.registerLearningEvent.execute({
      childId: profile.id,
      letterId: letter.id,
      activityId: `listen-${letter.id}`,
      activityType: "listen",
      eventType: "audio_played",
    });
  }, [dependencies.registerLearningEvent, letter, profile]);

  const speakWord = useCallback(
    async (wordText: string) => {
      setError(null);
      if (!soundEnabled || !letter) return;
      try {
        await logAudio();
        await dependencies.audioService.play(
          { id: `word-${wordText}`, text: wordText.toLocaleLowerCase("es") },
          () => {},
          (message) => setError(message),
        );
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "No se pudo reproducir la palabra.",
        );
      }
    },
    [dependencies.audioService, letter, logAudio, soundEnabled],
  );

  if (!letter) {
    return (
      <Page>
        <Heading>Esta letra todavía no está en la aventura.</Heading>
      </Page>
    );
  }

  return (
    <Page>
      <Heading>Conoce la letra</Heading>
      <ContentCard>
        <Text style={[styles.letter, { color: letter.color }]}>
          {letter.character} {letter.lowercase}
        </Text>
        <Text style={styles.name}>
          {letter.category === "vowel"
            ? `Vocal: se llama y suena ${letter.name}`
            : `Se llama ${letter.name} y suena ${letter.phoneme}`}
        </Text>
        <AudioButton
          label={
            letter.category === "vowel"
              ? `Escuchar la ${letter.character}`
              : `Escuchar ${letter.name}`
          }
          text={letter.name}
          onPlayed={logAudio}
        />
        {letter.category === "consonant" ? (
          <AudioButton
            label="Escuchar su sonido"
            text={letter.phoneme.replaceAll("/", "")}
            onPlayed={logAudio}
          />
        ) : null}
      </ContentCard>

      <Heading style={styles.section}>
        Palabras que empiezan con {letter.character}
      </Heading>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      {letter.words.map((word) => (
        <Pressable
          key={word.id}
          accessibilityRole="button"
          accessibilityLabel={`Escuchar ${word.word}`}
          onPress={() => void speakWord(word.word)}
          style={({ pressed }) => [
            styles.wordCard,
            pressed && styles.wordPressed,
          ]}
        >
          <Text style={styles.word}>
            {word.image.emoji} {word.word}
          </Text>
          <View style={styles.wordAudioBadge}>
            <Text style={styles.wordAudioIcon} accessible={false}>
              🔊
            </Text>
          </View>
        </Pressable>
      ))}

      {letter.syllables.length > 0 ? (
        <View style={styles.syllables}>
          <Text style={styles.subheading}>Explora sus sílabas</Text>
          <View style={styles.row}>
            {letter.syllables.map((syllable) => (
              <Link
                key={syllable}
                href={`/(child)/syllables/${syllable}`}
                style={styles.syllable}
              >
                <Text style={styles.syllableText}>{syllable}</Text>
              </Link>
            ))}
          </View>
        </View>
      ) : null}

      <Link href={`/(child)/activities/identify-${letter.id}`} asChild>
        <ActionButton label="Jugar con esta letra" />
      </Link>
      <Link href={`/(child)/activities/initial-sound-${letter.id}`} asChild>
        <ActionButton label="Escuchar palabras" variant="secondary" />
      </Link>
      {letter.category === "consonant" ? (
        <Link
          href={`/(child)/activities/syllable-explore-${letter.id}`}
          asChild
        >
          <ActionButton label="Explorar sílabas" variant="secondary" />
        </Link>
      ) : null}
      <Link href={`/(child)/tracing/${letter.id}`} asChild>
        <ActionButton label="Trazar la letra" variant="secondary" />
      </Link>
    </Page>
  );
}

const styles = StyleSheet.create({
  letter: { fontSize: 108, textAlign: "center", fontWeight: "900" },
  name: {
    color: colors.textPrimary,
    textAlign: "center",
    fontSize: 20,
    fontWeight: "600",
  },
  section: { fontSize: 22, marginTop: 8 },
  error: { color: colors.error, textAlign: "center", fontSize: 14 },
  wordCard: {
    minHeight: 68,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.cyan,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  wordPressed: { opacity: 0.72 },
  word: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: "700",
  },
  wordAudioBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.cyan,
    alignItems: "center",
    justifyContent: "center",
  },
  wordAudioIcon: { fontSize: 20 },
  syllables: { gap: 10 },
  subheading: { fontSize: 18, color: colors.textPrimary, fontWeight: "700" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  syllable: {
    minWidth: 54,
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  syllableText: { color: colors.primary, fontSize: 20, fontWeight: "800" },
});
