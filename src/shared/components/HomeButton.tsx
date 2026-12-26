import { Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../theme/colors";

interface HomeButtonProps {
  onPress: () => void;
}

export function HomeButton({ onPress }: HomeButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Volver al inicio"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label}>Inicio</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 56,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  label: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "700",
  },
  pressed: { opacity: 0.65 },
});
