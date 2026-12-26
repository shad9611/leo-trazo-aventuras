import { useEffect, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { activities } from "../../../src/modules/activities/content/activities";
import type { LearningProgressSummary } from "../../../src/modules/progress/domain/learning-event";
import { Page } from "../../../src/shared/components/Page";
import { Heading } from "../../../src/shared/components/Heading";
import { ContentCard } from "../../../src/shared/components/ContentCard";
import { useApp } from "../../../src/shared/providers/AppProvider";
import { colors } from "../../../src/shared/theme/colors";

const emptySummary: LearningProgressSummary = {
  activityCompletions: 0,
  audioPlayed: 0,
  tracesCompleted: 0,
  distinctLetters: 0,
  gameDurationSeconds: 0,
};

export default function ProgressScreen() {
  const { dependencies, profile } = useApp();
  const profileId = profile?.id;
  const [summary, setSummary] = useState(emptySummary);
  const [estimatedSeconds, setEstimatedSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profileId) return;
    let active = true;
    Promise.all([
      dependencies.getLearningProgress.getSummary(profileId),
      dependencies.getLearningProgress.execute(profileId),
    ])
      .then(([nextSummary, progress]) => {
        if (!active) return;
        setSummary(nextSummary);
        const estimate =
          progress.reduce((total, item) => {
            const matchingActivities = activities.filter(
              (activity) =>
                activity.letterId === item.activityKey &&
                activity.type === item.activityType,
            );
            const duration = matchingActivities[0]?.estimatedDurationSeconds ?? 0;
            return total + item.completions * duration;
          }, 0) + (nextSummary.gameDurationSeconds ?? 0);
        setEstimatedSeconds(estimate);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "No se pudo leer el progreso.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [dependencies, profileId]);

  return (
    <Page>
      <Heading>Un resumen de la aventura</Heading>
      <Text style={styles.note}>
        Estas cifras describen actividades realizadas, no miden ni califican el
        desarrollo.
      </Text>
      <ContentCard>
        <Text style={styles.stat}>{summary.distinctLetters} de 8</Text>
        <Text style={styles.label}>letras exploradas</Text>
      </ContentCard>
      <ContentCard>
        <Text style={styles.stat}>{summary.activityCompletions}</Text>
        <Text style={styles.label}>actividades completadas</Text>
      </ContentCard>
      <ContentCard>
        <Text style={styles.stat}>{summary.audioPlayed}</Text>
        <Text style={styles.label}>sonidos escuchados</Text>
      </ContentCard>
      <ContentCard>
        <Text style={styles.stat}>{summary.tracesCompleted}</Text>
        <Text style={styles.label}>trazos completados</Text>
      </ContentCard>
      <ContentCard>
        <Text style={styles.stat}>~{Math.ceil(estimatedSeconds / 60)} min</Text>
        <Text style={styles.label}>
          tiempo en juegos y actividades completadas
        </Text>
      </ContentCard>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  note: { color: colors.textSecondary, fontSize: 15, lineHeight: 21 },
  stat: {
    color: colors.primary,
    fontSize: 32,
    textAlign: "center",
    fontWeight: "900",
  },
  label: { color: colors.textSecondary, textAlign: "center", fontSize: 16 },
  error: { color: colors.error, textAlign: "center" },
});
