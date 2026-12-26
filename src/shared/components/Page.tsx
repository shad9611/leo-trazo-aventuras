import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import type { PropsWithChildren } from "react";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";

interface PageProps extends PropsWithChildren {
  scroll?: boolean;
  centerContent?: boolean;
  safeAreaEdges?: Edge[];
}

export function Page({
  children,
  scroll = true,
  centerContent = false,
  safeAreaEdges = ["left", "right"],
}: PageProps) {
  const { width, height } = useWindowDimensions();
  const compactLandscape = width > height && height < 700;
  const contentStyle = [
    styles.content,
    width >= 900 ? styles.wideContent : styles.compactContent,
    compactLandscape && styles.landscapeContent,
    centerContent && styles.centeredContent,
  ];

  return (
    <SafeAreaView edges={safeAreaEdges} style={styles.safeArea}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={contentStyle}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={contentStyle}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 960,
    alignSelf: "center",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  compactContent: { paddingVertical: spacing.sm },
  wideContent: { paddingVertical: spacing.lg, paddingHorizontal: spacing.lg },
  landscapeContent: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  centeredContent: { justifyContent: "center" },
});
