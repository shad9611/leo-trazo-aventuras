import { Link } from "expo-router";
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
import { colors } from "../../../src/shared/theme/colors";

const games = [
  { id: "find-letter", title: "Encuentra la letra", icon: "🔎" },
  { id: "build-word", title: "Construye una palabra", icon: "🧩" },
  { id: "missing-syllable", title: "Completa la sílaba", icon: "✨" },
  { id: "memory", title: "Memoria de letras", icon: "🧠" },
];

export default function GamesScreen() {
  const { height, width } = useWindowDimensions();
  const wideLayout = width >= 760;
  const compactLandscape = width > height && height < 700;

  return (
    <Page>
      <Heading>¡A jugar!</Heading>
      <View style={[styles.grid, wideLayout && styles.wideGrid]}>
        {games.map((game) => (
          <Link key={game.id} href={`/(child)/games/${game.id}`} asChild>
            <Pressable
              accessibilityRole="button"
              style={StyleSheet.flatten([
                wideLayout ? styles.wideCard : styles.fullCard,
                compactLandscape && styles.landscapeCard,
              ])}
            >
              <ContentCard>
                <View
                  style={[styles.row, compactLandscape && styles.landscapeRow]}
                >
                  <Text
                    style={[
                      styles.icon,
                      compactLandscape && styles.landscapeIcon,
                    ]}
                  >
                    {game.icon}
                  </Text>
                  <Text
                    style={[
                      styles.title,
                      compactLandscape && styles.landscapeTitle,
                    ]}
                  >
                    {game.title}
                  </Text>
                </View>
              </ContentCard>
            </Pressable>
          </Link>
        ))}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  grid: { gap: 12 },
  wideGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  fullCard: { width: "100%" },
  wideCard: { width: "48%" },
  landscapeCard: { width: "48%" },
  row: { flexDirection: "row", alignItems: "center", gap: 18 },
  landscapeRow: { gap: 10 },
  icon: { fontSize: 42 },
  landscapeIcon: { fontSize: 28 },
  title: {
    color: colors.primary,
    fontSize: 21,
    fontWeight: "800",
    flexShrink: 1,
  },
  landscapeTitle: { fontSize: 16 },
});
