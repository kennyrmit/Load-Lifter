import { generateEntityTasks } from "@/lib/generateEntityTasks";
// Tailor My Tasks — Sports & Hobbies: add activities so sports-scoped tasks generate per activity.
import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { SelectField } from "@/components/personalise/shared/SelectField";
import { palette } from "@/constants/palette";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";

import { formStyles } from "@/components/personalise/shared/formStyles";
import { sportScreenCopy } from "@/constants/personalise/screenCopy/sportCopy";
import {
  type DropdownOption,
  sportsActivityOptions,
} from "@/constants/personalise/shared/dropdownOption";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, TextInput } from "react-native";

type SportDetails = {
  appliesTo: string;
  activityType: string;
  otherActivityName: string;
  notes: string;
};

function createEmptySport(): SportDetails {
  return {
    appliesTo: "",
    activityType: "",
    otherActivityName: "",
    notes: "",
  };
}

export default function Sport() {
  const [sportDetails, setSportDetails] = useState<SportDetails>(() =>
    createEmptySport(),
  );
  const [householdOptions, setHouseholdOptions] = useState<DropdownOption[]>(
    [],
  );
  const [isSaving, setIsSaving] = useState(false);

  const updateSport = (patch: Partial<SportDetails>) => {
    setSportDetails((current) => ({ ...current, ...patch }));
  };

  useEffect(() => {
    let mounted = true;
    async function loadSportContext() {
      try {
        const session = await getOrCreateSession(supabase);
        if (!mounted) return;
        const userId = session.user.id;

        const [{ data: children }, { data: partner }] = await Promise.all([
          supabase.from("children").select("id, name").eq("user_id", userId),
          supabase.from("partner").select("id, name").eq("user_id", userId),
        ]);

        if (!mounted) return;

        const dynamicOptions: DropdownOption[] = [
          { label: "Me", value: userId },
        ];

        children?.forEach((child) => {
          if (!child.id || !child.name) return;
          dynamicOptions.push({
            label: child.name.trim(),
            value: child.id,
          });
        });

        const partnerRecord = partner?.[0];

        if (partnerRecord?.id && partnerRecord?.name) {
          dynamicOptions.push({
            label: partnerRecord.name.trim(),
            value: partnerRecord.id,
          });
        }

        setHouseholdOptions(dynamicOptions);
      } catch {
        if (mounted) setHouseholdOptions([]);
      }
    }

    void loadSportContext();
    return () => { mounted = false; };
  }, []);

  async function handleSaveSport() {
    if (isSaving) {
      return;
    }

    const hasIncompleteDetails =
      !sportDetails.appliesTo.trim() || !sportDetails.activityType.trim();

    if (hasIncompleteDetails) {
      Alert.alert(
        "Missing details",
        "Please choose who this is for and the activity.",
      );
      return;
    }

    if (
      sportDetails.activityType === "other" &&
      !sportDetails.otherActivityName.trim()
    ) {
      Alert.alert("Missing details", "Please enter the name of the activity.");
      return;
    }

    setIsSaving(true);

    try {
      const session = await getOrCreateSession(supabase);
      const userId = session.user.id;

      const selectedActivity =
        sportsActivityOptions.find(
          (option) => option.value === sportDetails.activityType,
        )?.label ?? sportDetails.activityType;
      const normalizedSportName =
        sportDetails.activityType === "other"
          ? sportDetails.otherActivityName.trim()
          : selectedActivity;
      const normalizedNote = sportDetails.notes.trim();
      const rows = [{
        user_id: userId,
        sport_name: normalizedSportName,
        note: normalizedNote || null,
        applies_to_id: sportDetails.appliesTo,
      }];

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

      await generateEntityTasks(userId);
      router.back();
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
      nextButtonText={isSaving ? "Saving…" : sportScreenCopy.nextButton}
      skipButtonText={sportScreenCopy.skipButton}
      onNext={handleSaveSport}
      disabled={isSaving}
      onSkip={() => {
        router.back();
      }}
    >
      <SelectField
        question={sportScreenCopy.appliesToLabel}
        selectedValue={sportDetails.appliesTo}
        options={householdOptions}
        placeholderLabel={sportScreenCopy.appliesToPlaceholder}
        onValueChange={(value) => updateSport({ appliesTo: value })}
      />

      <SelectField
        question={sportScreenCopy.activityLabel}
        selectedValue={sportDetails.activityType}
        options={sportsActivityOptions}
        placeholderLabel={sportScreenCopy.activityPlaceholder}
        onValueChange={(value) =>
          updateSport({
            activityType: value as string,
            otherActivityName:
              value === "other" ? sportDetails.otherActivityName : "",
          })
        }
      />

      {sportDetails.activityType === "other" ? (
        <QuestionColumn question={sportScreenCopy.otherActivityLabel}>
          <TextInput
            style={formStyles.responseCard}
            value={sportDetails.otherActivityName}
            onChangeText={(value) => updateSport({ otherActivityName: value })}
            placeholder={sportScreenCopy.otherActivityPlaceholder}
            placeholderTextColor={palette.muted}
            autoCorrect={false}
          />
        </QuestionColumn>
      ) : null}

      <QuestionColumn question={sportScreenCopy.notesLabel}>
        <TextInput
          style={formStyles.notesInput}
          value={sportDetails.notes}
          onChangeText={(value) => updateSport({ notes: value })}
          placeholder={sportScreenCopy.notesPlaceholder}
          placeholderTextColor={palette.muted}
          autoCorrect={false}
          multiline
          textAlignVertical="top"
        />
      </QuestionColumn>
    </PersonaliseScreenLayout>
  );
}
