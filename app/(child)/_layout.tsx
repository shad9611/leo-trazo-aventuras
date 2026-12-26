import { Stack, usePathname, useRouter } from "expo-router";
import { useWindowDimensions, View } from "react-native";
import { BottomNavigation } from "../../src/shared/components/BottomNavigation";
import { HomeButton } from "../../src/shared/components/HomeButton";
import { colors } from "../../src/shared/theme/colors";

export default function ChildLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { height, width } = useWindowDimensions();
  const compactTracing =
    pathname.startsWith("/tracing/") && (width > height || height < 560);

  return (
    <View style={styles.root}>
      <Stack
        screenOptions={{
          headerShown: true,
          headerTitle: "",
          headerTintColor: colors.primary,
          headerStyle: { backgroundColor: colors.background },
          headerBackTitle: "Atrás",
          headerRight: compactTracing
            ? () => <HomeButton onPress={() => router.replace("/(child)")} />
            : undefined,
        }}
      />
      {!compactTracing ? <BottomNavigation section="child" /> : null}
    </View>
  );
}

const styles = {
  root: { flex: 1 },
};
