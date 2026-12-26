import { Stack } from "expo-router";
import { View } from "react-native";
import { BottomNavigation } from "../../src/shared/components/BottomNavigation";
import { colors } from "../../src/shared/theme/colors";

export default function ParentLayout() {
  return (
    <View style={styles.root}>
      <Stack
        screenOptions={{
          headerShown: true,
          headerTitle: "",
          headerTintColor: colors.primary,
          headerStyle: { backgroundColor: colors.background },
          headerBackTitle: "Atrás",
        }}
      />
      <BottomNavigation section="parent" />
    </View>
  );
}

const styles = {
  root: { flex: 1 },
};
