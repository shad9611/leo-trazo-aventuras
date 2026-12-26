import { useState } from "react";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Page } from "../../src/shared/components/Page";
import { Heading } from "../../src/shared/components/Heading";
import { ActionButton } from "../../src/shared/components/ActionButton";
import { ContentCard } from "../../src/shared/components/ContentCard";
import { colors } from "../../src/shared/theme/colors";

export default function ParentDashboard() {
  const [unlocked, setUnlocked] = useState(false);

  return (
    <Page>
      <Heading>Zona para adultos</Heading>
      <ContentCard>
        <Text style={styles.copy}>
          Esta barrera evita entradas accidentales; no es una medida de
          seguridad.
        </Text>
        {!unlocked ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mantén presionado para abrir la zona para adultos"
            onLongPress={() => setUnlocked(true)}
            delayLongPress={900}
            style={styles.barrier}
          >
            <Text style={styles.barrierText}>Mantén presionado aquí</Text>
          </Pressable>
        ) : (
          <View style={styles.options}>
            <Link href="/(parent)/profile" asChild>
              <ActionButton label="Perfil infantil" />
            </Link>
            <Link href="/(parent)/progress" asChild>
              <ActionButton label="Resumen de progreso" variant="secondary" />
            </Link>
            <Link href="/(parent)/settings" asChild>
              <ActionButton label="Preferencias y datos" variant="secondary" />
            </Link>
          </View>
        )}
      </ContentCard>
    </Page>
  );
}

const styles = StyleSheet.create({
  copy: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 23,
    textAlign: "center",
  },
  barrier: {
    minHeight: 70,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 22,
    backgroundColor: colors.cyan,
  },
  barrierText: { color: colors.navy, fontSize: 18, fontWeight: "800" },
  options: { gap: 12 },
});
