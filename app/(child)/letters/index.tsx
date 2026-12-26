import { Link } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { letters } from "../../../src/modules/letters/content/letters";
import { Page } from "../../../src/shared/components/Page";
import { Heading } from "../../../src/shared/components/Heading";
import { ContentCard } from "../../../src/shared/components/ContentCard";
import { colors } from "../../../src/shared/theme/colors";

export default function LettersScreen() {
  const { height, width } = useWindowDimensions();
  const compactLandscape = width > height && height < 700;
  const tileWidth = compactLandscape
    ? width >= 1200
      ? "11%"
      : "12%"
    : width >= 1200
      ? "11%"
      : width >= 900
        ? "13%"
        : width >= 600
          ? "18%"
          : "21%";
  const vowels = letters.filter((letter) => letter.category === "vowel");
  const consonants = letters.filter(
    (letter) => letter.category === "consonant",
  );

  return (
    <Page>
      <Heading>Letras y sonidos</Heading>
      <Text style={styles.label}>Vocales</Text>
      <View style={styles.grid}>
        {vowels.map((letter) => (
          <Link key={letter.id} href={`/(child)/letters/${letter.id}`} asChild>
            <Pressable
              style={StyleSheet.flatten([
                styles.tile,
                compactLandscape && styles.landscapeTile,
                { width: tileWidth },
                { borderColor: letter.color },
              ])}
            >
              <Text
                style={[
                  styles.character,
                  compactLandscape && styles.landscapeCharacter,
                  { color: letter.color },
                ]}
              >
                {letter.character}
              </Text>
            </Pressable>
          </Link>
        ))}
      </View>
      <Text style={styles.label}>Consonantes</Text>
      <View style={styles.grid}>
        {consonants.map((letter) => (
          <Link key={letter.id} href={`/(child)/letters/${letter.id}`} asChild>
            <Pressable
              style={StyleSheet.flatten([
                styles.tile,
                { width: tileWidth },
                { borderColor: letter.color },
              ])}
            >
              <Text style={[styles.character, { color: letter.color }]}>
                {letter.character}
              </Text>
            </Pressable>
          </Link>
        ))}
      </View>
      <ContentCard>
        <Text style={styles.helper}>
          Toca una letra para escuchar su nombre y descubrir palabras.
        </Text>
      </ContentCard>
    </Page>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.textPrimary, fontSize: 20, fontWeight: "700" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
  },
  tile: {
    minWidth: 68,
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderRadius: 20,
  },
  character: { fontSize: 38, fontWeight: "900" },
  landscapeTile: { borderWidth: 2, borderRadius: 16 },
  landscapeCharacter: { fontSize: 30 },
  helper: { textAlign: "center", color: colors.textSecondary, fontSize: 16 },
});
