import { useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet, Text, useWindowDimensions } from "react-native";
import {
  getLetterById,
  getNextLetterById,
} from "../../../src/modules/letters/content/letters";
import { TracingBoard } from "../../../src/modules/tracing/presentation/TracingBoard";
import { Page } from "../../../src/shared/components/Page";
import { Heading } from "../../../src/shared/components/Heading";
import { useApp } from "../../../src/shared/providers/AppProvider";
import { colors } from "../../../src/shared/theme/colors";

export default function TracingScreen() {
  const { letterId } = useLocalSearchParams<{ letterId: string }>();
  const letter = getLetterById(letterId ?? "");
  const { dependencies, profile } = useApp();
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const compact = width > height || height < 560;

  if (!letter) {
    return (
      <Page>
        <Heading>Elige una letra para explorar su trazo.</Heading>
      </Page>
    );
  }

  const completeTrace = async () => {
    if (!profile) {
      throw new Error("No se encontró un perfil infantil activo.");
    }
    await dependencies.registerLearningEvent.execute({
      childId: profile.id,
      letterId: letter.id,
      activityId: `trace-${letter.id}`,
      activityType: "trace",
      eventType: "trace_completed",
    });
  };

  const nextLetter = getNextLetterById(letter.id);
  const goToNextLetter = () => {
    if (nextLetter) {
      router.replace(`/(child)/tracing/${nextLetter.id}`);
    } else {
      router.replace("/(child)/letters");
    }
  };

  return (
    <Page scroll={false}>
      <Heading>Trazamos la {letter.character}</Heading>
      {!compact ? (
        <Text style={styles.hint}>
          Sigue el camino con tu dedo. No hace falta hacerlo perfecto.
        </Text>
      ) : null}
      <TracingBoard
        compact={compact}
        letter={letter.character}
        onComplete={completeTrace}
        onNext={goToNextLetter}
        nextLabel={
          nextLetter ? `Siguiente: ${nextLetter.character}` : "Terminar"
        }
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  hint: { color: colors.textSecondary, fontSize: 17, lineHeight: 24 },
});
