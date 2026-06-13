// Tailor My Tasks — Ageing Parents: add/edit ageing parents for elder-care tasks.
import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { SelectField } from "@/components/personalise/shared/SelectField";
import { supabase } from "@/lib/supabase";
import { useState } from "react";

import { formStyles } from "@/components/personalise/shared/formStyles";
import { palette } from "@/constants/palette";
import { parentsScreenCopy } from "@/constants/personalise/screenCopy/parentsCopy";
import { numberOfOptions } from "@/constants/personalise/shared/dropdownOption";
import { useResizableList } from "@/hooks/useResizableList";
import { generateEntityTasks } from "@/lib/generateEntityTasks";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, TextInput, View } from "react-native";

type ParentsCountValue = (typeof numberOfOptions)[number]["value"];
type ParentDetails = {
  name: string;
  needs: string | null;
};

function createEmptyParent(): ParentDetails {
  return { name: "", needs: null };
}

export default function Parents() {
  const {
    items: parentsDetails,
    updateItem: updateParent,
    resizeItems: resizeParents,
  } = useResizableList<ParentDetails>({ createEmptyItem: createEmptyParent });
  const [isSaving, setIsSaving] = useState(false);

  // Save parents details
  async function handleSaveParents() {
    if (isSaving) {
      return;
    }

    // Check if any parents are missing details
    const hasIncompleteParent = parentsDetails.some(
      (parent) => !parent.name.trim(),
    );

    if (hasIncompleteParent) {
      Alert.alert("Missing details", "Please complete name for all parents.");
      return;
    }

    setIsSaving(true);

    try {
      // Get or create a session
      const session = await getOrCreateSession(supabase);

      // Get user ID from session
      const userId = session.user.id;
      // Filter parents details to only include parents with a name and needs
      const rows = parentsDetails
        .filter((parent) => parent.name.trim())
        .map((parent) => ({
          user_id: userId,
          name: parent.name.trim(),
          needs: parent.needs ? parent.needs.trim() : null,
        }));

      // Delete existing parents details, to prevent duplicates
      const { error: deleteError } = await supabase
        .from("ageing_parents")
        .delete()
        .eq("user_id", userId);

      // If error deleting existing parents details, throw it
      if (deleteError) {
        throw deleteError;
      }

      // Insert parents details
      if (rows.length > 0) {
        const { error: insertError } = await supabase
          .from("ageing_parents")
          .insert(rows);

        if (insertError) {
          throw insertError;
        }
      }

      await generateEntityTasks(userId);

      router.back();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save parents.";
      Alert.alert("Unable to save", message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <PersonaliseScreenLayout
      title={parentsScreenCopy.title}
      intro={parentsScreenCopy.intro}
      footerText={parentsScreenCopy.footer}
      nextButtonText={isSaving ? "Saving…" : parentsScreenCopy.nextButton}
      skipButtonText={parentsScreenCopy.skipButton}
      onNext={handleSaveParents}
      disabled={isSaving}
      onSkip={() => {
        router.back();
      }}
    >
      <SelectField<ParentsCountValue>
        question={parentsScreenCopy.parentsCountLabel}
        selectedValue={String(parentsDetails.length) as ParentsCountValue}
        options={numberOfOptions}
        onValueChange={resizeParents}
      />

      {parentsDetails.map((parent, index) => {
        const parentNumber = index + 1;

        return (
          <View key={`parent-${index}`} style={formStyles.itemBlock}>
            <QuestionColumn
              question={parentsScreenCopy.parentNameLabel(parentNumber)}
            >
              <TextInput
                style={formStyles.responseCard}
                value={parent.name}
                onChangeText={(text) => updateParent(index, { name: text })}
                placeholder={parentsScreenCopy.parentNamePlaceholder}
                placeholderTextColor={palette.muted}
              />
            </QuestionColumn>

            <QuestionColumn
              question={parentsScreenCopy.parentNeedsLabel(parentNumber)}
            >
              <TextInput
                style={formStyles.responseCard}
                value={parent.needs ?? ""}
                onChangeText={(text) => updateParent(index, { needs: text })}
                placeholder={parentsScreenCopy.parentNeedsPlaceholder}
                placeholderTextColor={palette.muted}
              />
            </QuestionColumn>
          </View>
        );
      })}
    </PersonaliseScreenLayout>
  );
}
