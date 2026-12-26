import {
  Image,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Link, Stack } from "expo-router";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useEffect } from "react";
import { Page } from "../../src/shared/components/Page";
import { ActionButton } from "../../src/shared/components/ActionButton";
import { Heading } from "../../src/shared/components/Heading";
import { ContentCard } from "../../src/shared/components/ContentCard";
import { colors } from "../../src/shared/theme/colors";
import { useApp } from "../../src/shared/providers/AppProvider";

const mascot = require("../../assets/images/monster-character.jpg");

export default function ChildHomeScreen() {
  const { profile } = useApp();
  const { height, width } = useWindowDimensions();
  const wideLayout = width >= 720;
  const compactLandscape = width > height && height < 700;
  const mascotOffset = useSharedValue(0);
  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: mascotOffset.value }],
  }));

  useEffect(() => {
    mascotOffset.set(
      withRepeat(
        withSequence(
          withTiming(-4, { duration: 900 }),
          withTiming(0, { duration: 900 }),
        ),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(mascotOffset);
  }, [mascotOffset]);

  const hero = (
    <View style={[styles.hero, compactLandscape && styles.landscapeHero]}>
      <Animated.View style={mascotStyle}>
        <Image
          source={mascot}
          accessibilityLabel="Leo, el personaje guía"
          style={[styles.mascot, compactLandscape && styles.landscapeMascot]}
        />
      </Animated.View>
      <Heading
        style={[styles.title, compactLandscape && styles.landscapeTitle]}
      >
        ¡Hola, {profile?.name || "explorador"}!
      </Heading>
      <Text
        style={[styles.subtitle, compactLandscape && styles.landscapeSubtitle]}
      >
        ¿Qué aventura quieres explorar hoy?
      </Text>
    </View>
  );

  const grid = (
    <View
      style={[
        styles.grid,
        wideLayout && styles.wideGrid,
        compactLandscape && styles.landscapeGrid,
      ]}
    >
      <Link href="/(child)/letters" asChild>
        <ActionButton
          label="🔤  Letras y sonidos"
          style={wideLayout ? styles.wideButton : styles.fullButton}
        />
      </Link>
      <Link href="/(child)/syllables" asChild>
        <ActionButton
          label="✨  Sílabas mágicas"
          variant="secondary"
          style={wideLayout ? styles.wideButton : styles.fullButton}
        />
      </Link>
      <Link href="/(child)/tracing/a" asChild>
        <ActionButton
          label="✍️  Trazos"
          style={wideLayout ? styles.wideButton : styles.fullButton}
        />
      </Link>
      <Link href="/(child)/games" asChild>
        <ActionButton
          label="🎲  ¡A jugar!"
          variant="secondary"
          style={wideLayout ? styles.wideButton : styles.fullButton}
        />
      </Link>
    </View>
  );

  const note = (
    <ContentCard>
      <Text style={[styles.note, compactLandscape && styles.landscapeNote]}>
        Puedes escuchar, tocar y volver a intentar cuando quieras.
      </Text>
    </ContentCard>
  );

  return (
    <Page centerContent safeAreaEdges={["top", "left", "right"]}>
      <Stack.Screen options={{ headerShown: false }} />
      {compactLandscape ? (
        <View style={styles.landscapeLayout}>
          <View style={styles.landscapeInfo}>
            {hero}
            {note}
          </View>
          {grid}
        </View>
      ) : (
        <>
          {hero}
          {grid}
          {note}
        </>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", gap: 8, paddingTop: 10 },
  mascot: {
    width: 130,
    height: 130,
    borderRadius: 65,
    resizeMode: "cover",
    backgroundColor: colors.surface,
  },
  title: { textAlign: "center", fontSize: 32 },
  subtitle: { color: colors.textSecondary, textAlign: "center", fontSize: 18 },
  grid: { gap: 12, marginTop: 8 },
  landscapeLayout: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  landscapeInfo: { width: "30%", alignItems: "center", gap: 10 },
  landscapeHero: { paddingTop: 0 },
  landscapeGrid: {
    flex: 1,
    marginTop: 0,
    gap: 8,
  },
  landscapeMascot: { width: 76, height: 76, borderRadius: 38 },
  landscapeTitle: { fontSize: 24, lineHeight: 29 },
  landscapeSubtitle: { fontSize: 14 },
  landscapeNote: { fontSize: 12, lineHeight: 16 },
  wideGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  fullButton: { width: "100%" },
  wideButton: { width: "48%" },
  note: {
    color: colors.textSecondary,
    textAlign: "center",
    fontSize: 16,
    lineHeight: 22,
  },
});
