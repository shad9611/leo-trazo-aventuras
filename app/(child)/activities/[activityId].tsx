import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { getActivityById } from "../../../src/modules/activities/content/activities";
import {
  getLetterById,
  getNextLetterById,
  letters,
} from "../../../src/modules/letters/content/letters";
import { Page } from "../../../src/shared/components/Page";
import { Heading } from "../../../src/shared/components/Heading";
import { ContentCard } from "../../../src/shared/components/ContentCard";
import { AudioButton } from "../../../src/shared/components/AudioButton";
import { ActionButton } from "../../../src/shared/components/ActionButton";
import { TracingBoard } from "../../../src/modules/tracing/presentation/TracingBoard";
import { useApp } from "../../../src/shared/providers/AppProvider";
import { colors } from "../../../src/shared/theme/colors";

export default function ActivityScreen() {
  const { activityId } = useLocalSearchParams<{ activityId: string }>();
  const activity = getActivityById(activityId ?? "");
  const letter = activity ? getLetterById(activity.letterId) : undefined;
  const currentActivityId = activity?.id;
  const currentLetterId = activity?.letterId;
  const currentActivityType = activity?.type;
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const compactLandscape = width > height && height < 700;
  const { dependencies, profile } = useApp();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const completedRef = useRef(false);
  const profileId = profile?.id;
  const registerLearningEvent = dependencies.registerLearningEvent;

  const matchOptions = useMemo(() => {
    if (!letter) return [];
    const targetWord = letter.words[0];
    const distractors = letters
      .filter((item) => item.id !== letter.id)
      .slice(0, 2)
      .map((item) => item.words[0]);
    const combined = [targetWord, ...distractors];
    return combined.sort((a, b) => a.word.localeCompare(b.word, "es"));
  }, [letter]);

  const record = async (
    eventType:
      | "activity_started"
      | "activity_completed"
      | "answer_selected"
      | "audio_played"
      | "trace_completed",
    metadata?: Record<string, string | number | boolean>,
  ) => {
    if (!profileId) {
      throw new Error("No se encontró un perfil infantil activo.");
    }
    if (!currentActivityId || !currentLetterId || !currentActivityType) {
      throw new Error("No se encontró la actividad actual.");
    }
    await registerLearningEvent.execute({
      childId: profileId,
      letterId: currentLetterId,
      activityId: currentActivityId,
      activityType: currentActivityType,
      eventType,
      metadata,
    });
  };

  useEffect(() => {
    if (!currentActivityId) return;
    completedRef.current = false;
    setCompleted(false);
    setFeedback(null);
    const startActivity = async () => {
      if (!profileId || !currentLetterId || !currentActivityType) {
        throw new Error("No se encontró un perfil o actividad activa.");
      }
      await registerLearningEvent.execute({
        childId: profileId,
        letterId: currentLetterId,
        activityId: currentActivityId,
        activityType: currentActivityType,
        eventType: "activity_started",
      });
    };
    void startActivity().catch((cause: unknown) => {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar el inicio de la actividad.",
      );
    });
  }, [
    currentActivityId,
    currentActivityType,
    currentLetterId,
    profileId,
    registerLearningEvent,
  ]);

  if (!activity || !letter) {
    return (
      <Page>
        <Heading>Esta actividad todavía no está disponible.</Heading>
      </Page>
    );
  }

  const complete = async (propagateError = false) => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      await record(
        activity.type === "trace" ? "trace_completed" : "activity_completed",
      );
      setCompleted(true);
      setFeedback(
        "¡Muy bien! Puedes explorar otra vez o elegir una nueva aventura.",
      );
    } catch (cause) {
      completedRef.current = false;
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar el progreso.",
      );
      if (propagateError) throw cause;
    }
  };

  const selectAnswer = async (answer: string, correct: boolean) => {
    try {
      await record("answer_selected", { selection: answer });
      if (correct) {
        await complete();
      } else {
        setFeedback(
          "¡Gracias por probar! Puedes escuchar y elegir otra opción.",
        );
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar la respuesta.",
      );
    }
  };

  const logAudio = async () => {
    await record("audio_played");
  };

  const nextLetter = getNextLetterById(letter.id);
  const goToNextLetter = () => {
    if (nextLetter) {
      router.replace(`/(child)/tracing/${nextLetter.id}`);
    } else {
      router.replace("/(child)/letters");
    }
  };

  const choiceButtons = (choices: string[], target: string) => (
    <View style={styles.choices}>
      {choices.map((choice, index) => (
        <Pressable
          key={`${choice}-${index}`}
          onPress={() => void selectAnswer(choice, choice === target)}
          style={({ pressed }) => [styles.choice, pressed && styles.pressed]}
        >
          <Text style={styles.choiceText}>{choice}</Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <Page>
      <Heading>{activity.title}</Heading>
      <ContentCard>
        <Text style={styles.instruction}>{activity.instruction}</Text>
        {activity.type === "listen" ? (
          <View style={styles.audioButtons}>
            <AudioButton
              label={`Escuchar ${letter.name}`}
              text={letter.name}
              onPlayed={logAudio}
            />
            <AudioButton
              label={`Escuchar ${letter.phoneme}`}
              text={letter.phoneme.replaceAll("/", "")}
              onPlayed={logAudio}
            />
            <ActionButton
              label="¡Terminé de escuchar!"
              onPress={() => void complete()}
            />
          </View>
        ) : null}
        {activity.type === "identify" ? (
          <>
            <AudioButton
              label="Escuchar la letra"
              text={letter.name}
              onPlayed={logAudio}
            />
            {choiceButtons(activity.payload.choices, activity.payload.target)}
          </>
        ) : null}
        {activity.type === "match" ? (
          <View style={styles.audioButtons}>
            <AudioButton
              label={`Escuchar la pista: ${letter.character}`}
              text={`Toca la palabra que empieza con ${letter.name}.`}
              onPlayed={logAudio}
            />
            <View style={styles.words}>
              {matchOptions.map((word) => (
                <Pressable
                  key={word.id}
                  onPress={() =>
                    void selectAnswer(word.word, word.id === letter.words[0].id)
                  }
                  style={({ pressed }) => [
                    styles.word,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.emoji}>{word.image.emoji}</Text>
                  <Text style={styles.wordText}>{word.word}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
        {activity.type === "initial-sound" ? (
          <View style={styles.audioButtons}>
            <View style={styles.words}>
              {letter.words.map((word) => (
                <View key={word.id} style={styles.word}>
                  <Text style={styles.emoji}>{word.image.emoji}</Text>
                  <Text style={styles.wordText}>{word.word}</Text>
                </View>
              ))}
            </View>
            {letter.words.map((word) => (
              <AudioButton
                key={`audio-${word.id}`}
                label={`Escuchar ${word.word}`}
                text={word.word}
                onPlayed={logAudio}
              />
            ))}
            <ActionButton
              label="¡Terminé de escuchar!"
              onPress={() => void complete()}
            />
          </View>
        ) : null}
        {activity.type === "syllable-explore" ? (
          <View style={styles.choices}>
            {letter.syllables.map((syllable) => (
              <AudioButton
                key={syllable}
                label={syllable}
                text={syllable.toLocaleLowerCase("es")}
                onPlayed={logAudio}
              />
            ))}
            <ActionButton
              label="¡Terminé de explorar!"
              onPress={() => void complete()}
            />
          </View>
        ) : null}
        {activity.type === "trace" ? (
          <TracingBoard
            letter={letter.character}
            compact={compactLandscape}
            onComplete={() => complete(true)}
            onNext={goToNextLetter}
            nextLabel={
              nextLetter ? `Siguiente: ${nextLetter.character}` : "Terminar"
            }
          />
        ) : null}
      </ContentCard>
      {feedback ? (
        <Text accessibilityLiveRegion="polite" style={styles.feedback}>
          {feedback}
        </Text>
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      {completed && activity.type !== "trace" ? (
        <Link href="/(child)" asChild>
          <ActionButton label="Volver a la aventura" />
        </Link>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  instruction: {
    color: colors.textSecondary,
    textAlign: "center",
    fontSize: 18,
    lineHeight: 25,
  },
  audioButtons: { gap: 12 },
  choices: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
  },
  choice: {
    minWidth: 88,
    minHeight: 88,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: colors.cyan,
  },
  choiceText: { color: colors.navy, fontSize: 38, fontWeight: "900" },
  words: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  word: {
    minWidth: 104,
    minHeight: 104,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 18,
    padding: 10,
    backgroundColor: colors.surfaceElevated,
  },
  emoji: { fontSize: 40 },
  wordText: { color: colors.primary, fontSize: 17, fontWeight: "700" },
  feedback: {
    color: colors.success,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
  },
  error: { color: colors.error, textAlign: "center" },
  pressed: { opacity: 0.75 },
});
