import { useState } from "react";
import { Alert, StyleSheet, Switch, Text } from "react-native";
import { Page } from "../../../src/shared/components/Page";
import { Heading } from "../../../src/shared/components/Heading";
import { ContentCard } from "../../../src/shared/components/ContentCard";
import { ActionButton } from "../../../src/shared/components/ActionButton";
import { useApp } from "../../../src/shared/providers/AppProvider";
import { colors } from "../../../src/shared/theme/colors";

export default function SettingsScreen() {
  const { dependencies, profile, setProfile, soundEnabled, setSoundEnabled } =
    useApp();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const resetProgress = () => {
    if (!profile) return;
    Alert.alert(
      "Reiniciar progreso",
      "Se borrarán las actividades y resultados guardados en este dispositivo.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Reiniciar",
          style: "destructive",
          onPress: () => {
            void dependencies.resetLearningProgress
              .execute(profile.id)
              .then(() => {
                setError(null);
                setMessage("El progreso se reinició correctamente.");
              })
              .catch((cause: unknown) => {
                setMessage(null);
                setError(
                  cause instanceof Error
                    ? cause.message
                    : "No se pudo reiniciar el progreso.",
                );
              });
          },
        },
      ],
    );
  };

  const deleteProfile = () => {
    if (!profile) return;
    Alert.alert(
      "Eliminar datos locales",
      "Se eliminarán el perfil infantil y su progreso de este dispositivo. Se creará un perfil nuevo vacío.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            void dependencies.deleteChildProfile
              .execute(profile.id)
              .then(() => dependencies.getOrCreateProfile.execute())
              .then((freshProfile) => {
                setProfile(freshProfile);
                setError(null);
                setMessage(
                  "Los datos anteriores se eliminaron y se creó un perfil Explorador nuevo.",
                );
              })
              .catch((cause: unknown) => {
                setMessage(null);
                setError(
                  cause instanceof Error
                    ? cause.message
                    : "No se pudieron eliminar los datos.",
                );
              });
          },
        },
      ],
    );
  };

  return (
    <Page>
      <Heading>Preferencias y datos</Heading>
      <ContentCard>
        <Text style={styles.title}>Sonido</Text>
        <Switch
          accessibilityLabel="Activar voz y sonidos"
          value={soundEnabled}
          onValueChange={(enabled) => {
            void setSoundEnabled(enabled).catch((cause: unknown) =>
              setError(
                cause instanceof Error
                  ? cause.message
                  : "No se pudo guardar la preferencia.",
              ),
            );
          }}
          trackColor={{ false: colors.border, true: colors.cyan }}
        />
      </ContentCard>
      <ContentCard>
        <Text style={styles.note}>
          El perfil y el progreso se guardan localmente. La aplicación no
          necesita una cuenta ni transmite estos datos.
        </Text>
        <ActionButton
          label="Reiniciar progreso"
          variant="secondary"
          onPress={resetProgress}
        />
        <ActionButton
          label="Eliminar perfil y progreso"
          onPress={deleteProfile}
        />
      </ContentCard>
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
    </Page>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.textPrimary, fontSize: 18, fontWeight: "700" },
  note: { color: colors.textSecondary, fontSize: 15, lineHeight: 21 },
  success: { color: colors.success, textAlign: "center", fontWeight: "700" },
  error: { color: colors.error, textAlign: "center" },
});
