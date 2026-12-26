import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Alert, StyleSheet, Text, TextInput } from "react-native";
import { Page } from "../../../src/shared/components/Page";
import { Heading } from "../../../src/shared/components/Heading";
import { ContentCard } from "../../../src/shared/components/ContentCard";
import { ActionButton } from "../../../src/shared/components/ActionButton";
import { useApp } from "../../../src/shared/providers/AppProvider";
import { colors } from "../../../src/shared/theme/colors";

export default function ChildProfileScreen() {
  const router = useRouter();
  const { dependencies, profile, setProfile } = useApp();
  const profileName = profile?.name ?? "";
  const [name, setName] = useState(profileName);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(profileName);
  }, [profileName]);

  const save = async () => {
    if (!profile || saving) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await dependencies.updateProfile.execute(profile, name);
      setProfile(updated);
      setMessage("El perfil se guardó en este dispositivo.");
      Alert.alert(
        "Perfil guardado",
        `¡Listo! Guardamos el perfil como "${updated.name}".`,
        [
          {
            text: "Ir al inicio",
            onPress: () => router.replace("/(child)"),
          },
        ],
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar el perfil.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page>
      <Heading>Perfil infantil</Heading>
      <ContentCard>
        <Text style={styles.label}>Nombre o apodo (opcional)</Text>
        <TextInput
          accessibilityLabel="Nombre o apodo del perfil infantil"
          value={name}
          onChangeText={setName}
          maxLength={30}
          placeholder="Explorador"
          placeholderTextColor={colors.textSecondary}
          style={styles.input}
          returnKeyType="done"
        />
        <Text style={styles.note}>
          El nombre se guarda únicamente en este dispositivo. No hace falta
          añadir fecha de nacimiento.
        </Text>
        <ActionButton
          label={saving ? "Guardando..." : "Guardar perfil"}
          disabled={saving}
          onPress={() => void save()}
        />
        {message ? (
          <Text accessibilityLiveRegion="polite" style={styles.success}>
            {message}
          </Text>
        ) : null}
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
      </ContentCard>
    </Page>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.textPrimary, fontSize: 17, fontWeight: "700" },
  input: {
    minHeight: 54,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceElevated,
    fontSize: 18,
  },
  note: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  success: { color: colors.success, textAlign: "center", fontWeight: "700" },
  error: { color: colors.error, textAlign: "center" },
});
