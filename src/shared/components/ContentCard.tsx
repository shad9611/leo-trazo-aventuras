import { StyleSheet, View, useWindowDimensions } from "react-native";
import type { PropsWithChildren } from "react";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";

export function ContentCard({ children }: PropsWithChildren) {
  const { width, height } = useWindowDimensions();
  const compactLandscape = width > height && height < 700;

  return (
    <View style={[styles.card, compactLandscape && styles.landscapeCard]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    gap: spacing.sm,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  landscapeCard: { padding: spacing.sm, gap: spacing.xs, borderRadius: 18 },
});
