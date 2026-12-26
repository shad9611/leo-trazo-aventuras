import { useCallback, useState } from "react";
import { Link } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import {
  syllables,
  type SyllableContent,
} from "../../../src/modules/syllables/content/syllables";
import { Page } from "../../../src/shared/components/Page";
import { Heading } from "../../../src/shared/components/Heading";
import { useApp } from "../../../src/shared/providers/AppProvider";
import { colors } from "../../../src/shared/theme/colors";

export default function SyllablesScreen() {
  const { height, width } = useWindowDimensions();
  const { dependencies, profile, soundEnabled } = useApp();
  const [error, setError] = useState<string | null>(null);
  const compactLandscape = width > height && height < 700;
  const tileWidth = compactLandscape
    ? "18%"
    : width >= 1200
      ? "15%"
      : width >= 900
        ? "18%"
        : "29%";

  const playSyllable = useCallback(
    async (syllable: SyllableContent) => {
      setError(null);
      if (!soundEnabled) return;
      try {
        if (profile) {
          await dependencies.registerLearningEvent.execute({
            childId: profile.id,
            letterId: syllable.consonant.toLocaleLowerCase("es"),
            activityId: `syllable-${syllable.id}`,
            activityType: "syllable-explore",
            eventType: "audio_played",
          });
        }
        await dependencies.audioService.play(
          { id: syllable.id, text: syllable.spokenText },
          () => {},
          (message) => setError(message),
        );
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "No se pudo reproducir la sílaba.",
        );
      }
    },
    [dependencies, profile, soundEnabled],
  );

  return (
    <Page>
      <Heading>Sílabas mágicas</Heading>
      <Text
        style={[styles.subtitle, compactLandscape && styles.landscapeSubtitle]}
      >
        Toca una sílaba para escucharla al instante, o usa “Explorar” para jugar
        con su letra.
      </Text>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <View style={[styles.grid, compactLandscape && styles.landscapeGrid]}>
        {syllables.map((syllable) => (
          <View
            key={syllable.id}
            style={StyleSheet.flatten([
              styles.tile,
              compactLandscape && styles.landscapeTile,
              { width: tileWidth },
            ])}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Escuchar sílaba ${syllable.id}`}
              onPress={() => void playSyllable(syllable)}
              style={({ pressed }) => [
                styles.listenArea,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[styles.text, compactLandscape && styles.landscapeText]}
              >
                {syllable.id}
              </Text>
              <View style={styles.audioBadge}>
                <Text style={styles.icon} accessible={false}>
                  🔊
                </Text>
              </View>
            </Pressable>
            <Link href={`/(child)/syllables/${syllable.id}`} asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Explorar sílaba ${syllable.id}`}
                style={styles.exploreButton}
              >
                <Text style={styles.exploreText}>Explorar</Text>
              </Pressable>
            </Link>
          </View>
        ))}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  subtitle: { color: colors.textSecondary, fontSize: 17 },
  landscapeSubtitle: { fontSize: 14 },
  error: { color: colors.error, textAlign: "center", fontSize: 14 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
  },
  landscapeGrid: { gap: 8 },
  tile: {
    minWidth: 92,
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.cyan,
    overflow: "hidden",
  },
  landscapeTile: { borderRadius: 16 },
  listenArea: {
    minHeight: 92,
    paddingTop: 10,
    paddingBottom: 6,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  pressed: { opacity: 0.72 },
  text: { color: colors.primary, fontSize: 30, fontWeight: "900" },
  landscapeText: { fontSize: 23 },
  audioBadge: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    backgroundColor: colors.cyan,
  },
  icon: { fontSize: 19 },
  exploreButton: {
    minHeight: 36,
    backgroundColor: colors.surfaceElevated,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  exploreText: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: "700",
  },
});
