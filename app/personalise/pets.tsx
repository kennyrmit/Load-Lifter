// Tailor My Tasks — Pets: add/edit pets so pet-scoped tasks generate per pet.
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { palette } from "@/constants/palette";
import { supabase } from "@/lib/supabase";
import { useState } from "react";

import { formStyles } from "@/components/personalise/shared/formStyles";
import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { SelectField } from "@/components/personalise/shared/SelectField";
import { petsScreenCopy } from "@/constants/personalise/screenCopy/petsCopy";
import {
  numberOfOptions,
  petTypeOptions,
} from "@/constants/personalise/shared/dropdownOption";
import { useResizableList } from "@/hooks/useResizableList";
import { generateEntityTasks } from "@/lib/generateEntityTasks";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, TextInput, View } from "react-native";

type PetDetails = {
  name: string;
  type: string;
};

function createEmptyPet(): PetDetails {
  return { name: "", type: "" };
}

export default function Pets() {
  const {
    items: petsDetails,
    updateItem: updatePet,
    resizeItems: resizePets,
  } = useResizableList<PetDetails>({ createEmptyItem: createEmptyPet });
  const [isSaving, setIsSaving] = useState(false);

  // Save pets details
  async function handleSavePets() {
    if (isSaving) {
      return;
    }

    // Check if any pets are missing details
    const hasIncompletePet = petsDetails.some(
      (pet) => !pet.name.trim() || !pet.type,
    );

    if (hasIncompletePet) {
      Alert.alert(
        "Missing details",
        "Please complete name and type for all pets.",
      );
      return;
    }

    setIsSaving(true);

    try {
      // Get or create a session
      const session = await getOrCreateSession(supabase);

      // Get user ID from session
      const userId = session.user.id;
      // Filter pets details to only include pets with a name and type
      const rows = petsDetails
        .filter((pet) => pet.name.trim() && pet.type)
        .map((pet) => ({
          user_id: userId,
          name: pet.name.trim(),
          type: pet.type.trim(),
        }));

      // Delete existing pets details, to prevent duplicates
      const { error: deleteError } = await supabase
        .from("pets")
        .delete()
        .eq("user_id", userId);

      // If error deleting existing pets details, throw it
      if (deleteError) {
        throw deleteError;
      }

      // Insert pets details
      if (rows.length > 0) {
        const { error: insertError } = await supabase.from("pets").insert(rows);

        if (insertError) {
          throw insertError;
        }
      }

      await generateEntityTasks(userId);

      // Navigate to next (cars) screen
      router.back();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save pets.";
      Alert.alert("Unable to save", message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <PersonaliseScreenLayout
      title={petsScreenCopy.title}
      intro={petsScreenCopy.intro}
      footerText={petsScreenCopy.footer}
      nextButtonText={isSaving ? "Saving…" : petsScreenCopy.nextButton}
      skipButtonText={petsScreenCopy.skipButton}
      onNext={handleSavePets}
      disabled={isSaving}
      onSkip={() => {
        router.back();
      }}
    >
      <SelectField
        question={petsScreenCopy.petsCountLabel}
        selectedValue={String(petsDetails.length)}
        options={numberOfOptions}
        onValueChange={resizePets}
      />

      {petsDetails.map((pet, index) => {
        const petNumber = index + 1;

        return (
          <View key={`pet-${index}`} style={formStyles.itemBlock}>
            <QuestionColumn question={petsScreenCopy.petNameLabel(petNumber)}>
              <TextInput
                style={formStyles.responseCard}
                value={pet.name}
                onChangeText={(text) => updatePet(index, { name: text })}
                placeholder={petsScreenCopy.petNamePlaceholder}
                placeholderTextColor={palette.muted}
              />
            </QuestionColumn>

            <SelectField
              question={petsScreenCopy.petTypeLabel(petNumber)}
              placeholderLabel={petsScreenCopy.petTypePlaceholder}
              selectedValue={pet.type}
              options={petTypeOptions}
              onValueChange={(value) => updatePet(index, { type: value })}
            />
          </View>
        );
      })}
    </PersonaliseScreenLayout>
  );
}
