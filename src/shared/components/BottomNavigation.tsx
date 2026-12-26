import { useRouter } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme/colors";

type NavigationSection = "child" | "parent";

interface BottomNavigationProps {
  section: NavigationSection;
}

export function BottomNavigation({ section }: BottomNavigationProps) {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const compact = height < 600;

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <View style={styles.items}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ir al inicio"
          accessibilityState={{ selected: section === "child" }}
          onPress={() => router.replace("/(child)")}
          style={({ pressed }) =>
            StyleSheet.flatten([
              styles.item,
              compact && styles.compactItem,
              section === "child" && styles.activeItem,
              pressed && styles.pressed,
            ])
          }
        >
          <Text style={styles.icon} accessible={false}>
            🏠
          </Text>
          <Text style={styles.label}>Inicio</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ir a la zona para adultos"
          accessibilityState={{ selected: section === "parent" }}
          onPress={() => router.replace("/(parent)")}
          style={({ pressed }) =>
            StyleSheet.flatten([
              styles.item,
              compact && styles.compactItem,
              section === "parent" && styles.activeItem,
              pressed && styles.pressed,
            ])
          }
        >
          <Text style={styles.icon} accessible={false}>
            ⚙️
          </Text>
          <Text style={styles.label}>Adultos</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  items: {
    flexDirection: "row",
    alignSelf: "center",
    width: "100%",
    maxWidth: 680,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
    gap: 12,
  },
  item: {
    flex: 1,
    minHeight: 52,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    borderRadius: 18,
  },
  compactItem: { minHeight: 44 },
  activeItem: { backgroundColor: colors.cyan },
  pressed: { opacity: 0.72 },
  icon: { fontSize: 20 },
  label: { color: colors.primary, fontSize: 15, fontWeight: "700" },
});
