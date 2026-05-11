import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { SelectField } from "@/components/personalise/shared/SelectField";
import { supabase } from "@/lib/supabase";
import { useState } from "react";

import { sportScreenCopy } from "@/constants/personalise/screenCopy/sportCopy";
import {
  trainingFrequencyOptions,
  trainingDayOptions,
  gameTimeOptions,
} from "@/constants/personalise/shared/dropdownOption";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, TextInput, Text, StyleSheet, View } from "react-native";

type TrainingFrequencyValue = (typeof trainingFrequencyOptions)[number]["value"];
type TrainingDayValue = (typeof trainingDayOptions)[number]["value"];
type GameTimeValue = (typeof gameTimeOptions)[number]["value"];

type SportDetails = {
  sport_name: string;
  training_frequency: string;
  training_days: string;
  game_time: string;
  game_location: string;
};

function createEmptySport(): SportDetails {
  return {
    sport_name: "",
    training_frequency: "",
    training_days: "",
    game_time: "",
    game_location: "",
  };
}

export default function Sport() {
  const [sportDetails, setSportDetails] = useState<SportDetails>(() =>
    createEmptySport(),
  );
  const [isSaving, setIsSaving] = useState(false);

  const updateSport = (patch: Partial<SportDetails>) => {
    setSportDetails((current) => ({ ...current, ...patch }));
  };

  async function handleSaveSport() {
    if (isSaving) {
      return;
    }

    const hasIncompleteDetails =
      !sportDetails.sport_name.trim() ||
      !sportDetails.training_frequency.trim() ||
      !sportDetails.training_days.trim() ||
      !sportDetails.game_time.trim() ||
      !sportDetails.game_location.trim();

    if (hasIncompleteDetails) {
      Alert.alert("Missing details", "Please complete all details.");
      return;
    }

    setIsSaving(true);

    try {
      const session = await getOrCreateSession(supabase);
      const userId = session.user.id;

      const rows = {
        user_id: userId,
        sport_name: sportDetails.sport_name.trim(),
        training_frequency: sportDetails.training_frequency.trim(),
        training_days: sportDetails.training_days.trim(),
        game_time: sportDetails.game_time.trim(),
        game_location: sportDetails.game_location.trim(),
      };

      const { error: deleteError } = await supabase
        .from("sport")
        .delete()
        .eq("user_id", userId);

      if (deleteError) {
        throw deleteError;
      }

      const { error: insertError } = await supabase.from("sport").insert(rows);

      if (insertError) {
        throw insertError;
      }

      router.push("/");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save sport.";
      Alert.alert("Unable to save", message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <PersonaliseScreenLayout
      title={sportScreenCopy.title}
      intro={sportScreenCopy.intro}
      footerText={sportScreenCopy.footer}
      nextButtonText={sportScreenCopy.nextButton}
      skipButtonText={sportScreenCopy.skipButton}
      onNext={handleSaveSport}
      onSkip={() => {
        router.push("/");
      }}
    >

      <View style={styles.fieldContainer}>
        <Text style={styles.question}>{sportScreenCopy.sportNameLabel}</Text>
        <TextInput
          style={styles.textInput}
          value={sportDetails.sport_name}
          onChangeText={(value) => updateSport({ sport_name: value })}
          placeholder={sportScreenCopy.sportNamePlaceholder}
          placeholderTextColor="#9CA3AF"
          autoCorrect={false}
        />
      </View>

      <SelectField<TrainingFrequencyValue>
        question={sportScreenCopy.trainingFrequencyLabel}
        selectedValue={sportDetails.training_frequency as TrainingFrequencyValue}
        options={trainingFrequencyOptions}
        placeholderLabel={sportScreenCopy.trainingFrequencyPlaceholder}
        onValueChange={(value) => updateSport({ training_frequency: value })}
      />

      <SelectField<TrainingDayValue>
        question={sportScreenCopy.trainingDaysLabel}
        selectedValue={sportDetails.training_days as TrainingDayValue}
        options={trainingDayOptions}
        placeholderLabel={sportScreenCopy.trainingDaysPlaceholder}
        onValueChange={(value) => updateSport({ training_days: value })}
      />
      <SelectField<GameTimeValue>
        question={sportScreenCopy.gameTimeLabel}
        selectedValue={sportDetails.game_time as GameTimeValue}
        options={gameTimeOptions}
        placeholderLabel={sportScreenCopy.gameTimePlaceholder}
        onValueChange={(value) => updateSport({ game_time: value })}
      />
      <View style={styles.fieldContainer}>
        <Text style={styles.question}>{sportScreenCopy.gameLocationLabel}</Text>
        <TextInput
          style={styles.textInput}
          value={sportDetails.game_location}
          onChangeText={(value) => updateSport({ game_location: value })}
          placeholder={sportScreenCopy.gameLocationPlaceholder}
          placeholderTextColor="#9CA3AF"
          autoCorrect={false}
        />
      </View>
    </PersonaliseScreenLayout>
  );
}

const styles = StyleSheet.create({
  fieldContainer: {
    marginBottom: 16,
  },
  question: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
    color: "#111827",
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },
});