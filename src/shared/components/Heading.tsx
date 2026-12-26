import {
  StyleSheet,
  Text,
  type TextProps,
  useWindowDimensions,
} from "react-native";
import { colors } from "../theme/colors";

export function Heading({ style, ...props }: TextProps) {
  const { width, height } = useWindowDimensions();
  const compactLandscape = width > height && height < 700;

  return (
    <Text
      accessibilityRole="header"
      {...props}
      style={[
        styles.heading,
        compactLandscape && styles.landscapeHeading,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  heading: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 34,
  },
  landscapeHeading: { fontSize: 24, lineHeight: 29 },
});
