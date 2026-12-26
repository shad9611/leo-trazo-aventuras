import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";
import { useApp } from "../providers/AppProvider";

interface AudioButtonProps {
  label: string;
  text: string;
  onPlayed?: () => Promise<void>;
}

export function AudioButton({ label, text, onPlayed }: AudioButtonProps) {
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const { dependencies, soundEnabled } = useApp();

  const speak = useCallback(async () => {
    setError(null);
    if (!soundEnabled) return;
    try {
      await onPlayed?.();
      setPlaying(true);
      await dependencies.audioService.play(
        { id: label, text },
        () => setPlaying(false),
        (message) => {
          setPlaying(false);
          setError(message);
        },
      );
    } catch (cause) {
      setPlaying(false);
      setError(
        cause instanceof Error ? cause.message : "No se pudo iniciar el audio.",
      );
    }
  }, [dependencies.audioService, label, onPlayed, soundEnabled, text]);

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={playing ? `Reproduciendo ${label}` : label}
        accessibilityState={{ busy: playing }}
        onPress={() => void speak()}
        style={({ pressed }) => [
          styles.button,
          playing && styles.buttonPlaying,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.icon} accessible={false}>
          {playing ? "🔈" : "🔊"}
        </Text>
        <Text style={styles.label}>{playing ? "Escuchando..." : label}</Text>
      </Pressable>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  button: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: colors.cyan,
  },
  buttonPlaying: {
    opacity: 0.85,
  },
  icon: { fontSize: 24 },
  label: { color: colors.navy, fontSize: 17, fontWeight: "700" },
  pressed: { opacity: 0.72 },
  error: { color: colors.error, fontSize: 14, textAlign: "center" },
});
