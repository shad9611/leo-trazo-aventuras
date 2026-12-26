import { Link, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text } from "react-native";
import { getSyllableById } from "../../../src/modules/syllables/content/syllables";
import { Page } from "../../../src/shared/components/Page";
import { Heading } from "../../../src/shared/components/Heading";
import { ContentCard } from "../../../src/shared/components/ContentCard";
import { AudioButton } from "../../../src/shared/components/AudioButton";
import { ActionButton } from "../../../src/shared/components/ActionButton";
import { useApp } from "../../../src/shared/providers/AppProvider";
import { colors } from "../../../src/shared/theme/colors";

export default function SyllableDetailScreen() {
  const { syllableId } = useLocalSearchParams<{ syllableId: string }>();
  const syllable = getSyllableById(syllableId ?? "");
  const { dependencies, profile } = useApp();

  if (!syllable) {
    return (
      <Page>
        <Heading>Esta sílaba todavía no está en la aventura.</Heading>
      </Page>
    );
  }

  const logAudio = async () => {
    if (!profile) return;
    await dependencies.registerLearningEvent.execute({
      childId: profile.id,
      letterId: syllable.consonant.toLocaleLowerCase("es"),
      activityId: `syllable-${syllable.id}`,
      activityType: "syllable-explore",
      eventType: "audio_played",
    });
  };

  return (
    <Page>
      <Heading>Explora esta sílaba</Heading>
      <ContentCard>
        <Text style={styles.syllable}>{syllable.id}</Text>
        <Text style={styles.explanation}>
          La {syllable.consonant} se encuentra con la {syllable.vowel}.
        </Text>
        <AudioButton
          label={`Escuchar ${syllable.id}`}
          text={syllable.spokenText}
          onPlayed={logAudio}
        />
      </ContentCard>
      <Link
        href={`/(child)/activities/identify-${syllable.consonant.toLowerCase()}`}
        asChild
      >
        <ActionButton label="Jugar con la letra" />
      </Link>
    </Page>
  );
}

const styles = StyleSheet.create({
  syllable: {
    color: colors.primary,
    fontSize: 96,
    fontWeight: "900",
    textAlign: "center",
  },
  explanation: {
    color: colors.textSecondary,
    fontSize: 18,
    textAlign: "center",
  },
});
