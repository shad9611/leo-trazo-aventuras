import { Pressable, StyleSheet, Text, type PressableProps } from "react-native";
import { colors } from "../theme/colors";

interface ActionButtonProps extends PressableProps {
  label: string;
  variant?: "primary" | "secondary" | "quiet";
}

export function ActionButton({
  label,
  variant = "primary",
  style,
  ...props
}: ActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? label}
      style={({ pressed, hovered }) => [
        styles.base,
        variant === "primary" && styles.primary,
        variant === "secondary" && styles.secondary,
        variant === "quiet" && styles.quiet,
        pressed && styles.pressed,
        typeof style === "function" ? style({ pressed, hovered }) : style,
      ]}
      {...props}
    >
      <Text
        style={[styles.label, variant === "secondary" && styles.secondaryLabel]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    minWidth: 56,
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: colors.primary },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  quiet: { backgroundColor: "transparent" },
  label: {
    color: colors.surfaceElevated,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  secondaryLabel: { color: colors.primary },
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
});
