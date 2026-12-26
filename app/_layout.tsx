import { Stack, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SQLiteProvider } from "expo-sqlite";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { migrateDatabase } from "../src/database/migration-runner";
import { AppProvider, useApp } from "../src/shared/providers/AppProvider";
import { colors } from "../src/shared/theme/colors";

function Navigation() {
  const { dependencies, loading, error } = useApp();
  const pathname = usePathname();

  useEffect(() => {
    return () => {
      void dependencies.audioService
        .stop()
        .catch((cause: unknown) =>
          console.error(
            "No se pudo detener el audio al cambiar de pantalla.",
            cause,
          ),
        );
    };
  }, [dependencies.audioService, pathname]);

  if (loading || error) {
    return (
      <View style={styles.state}>
        <Text style={styles.message}>{error ?? "Preparando la aventura…"}</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SQLiteProvider databaseName="leo-traza.db" onInit={migrateDatabase}>
        <AppProvider>
          <Navigation />
        </AppProvider>
      </SQLiteProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  state: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 28,
    backgroundColor: colors.background,
  },
  message: {
    color: colors.textPrimary,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
  },
});
