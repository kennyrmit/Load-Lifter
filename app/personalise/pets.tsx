import { ActionFooter } from "@/components/personalise/shared/ActionFooter";
import { Intro } from "@/components/personalise/shared/Intro";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { palette } from "@/constants/palette";
import { supabase } from "@/lib/supabase";
import { Picker } from "@react-native-picker/picker";
import { useState } from "react";

import { petsScreenCopy } from "@/constants/personalise/screenCopy/petsCopy";
import { numberOfOptions } from "@/constants/personalise/shared/dropdownOption";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type PetsCountValue = (typeof numberOfOptions)[number]["value"];
type PetDetails = {
  name: string;
  type: string;
};

function createEmptyPet(): PetDetails {
  return { name: "", type: "" };
}

export default function Pets() {
  const [petsDetails, setPetsDetails] = useState<PetDetails[]>(() => [
    createEmptyPet(),
  ]);
  const [isSaving, setIsSaving] = useState(false);
  const updatePet = (index: number, patch: Partial<PetDetails>) => {
    setPetsDetails((current) =>
      current.map((pet, petIndex) =>
        petIndex === index ? { ...pet, ...patch } : pet,
      ),
    );
  };
  // Resize pets array based on the number of pets selected
  const resizePets = (nextCount: PetsCountValue) => {
    const count = Number(nextCount);
    setPetsDetails((current) => {
      if (current.length === count) {
        return current;
      }
      if (current.length > count) {
        return current.slice(0, count);
      }
      return [
        ...current,
        ...Array.from({ length: count - current.length }, () =>
          createEmptyPet(),
        ),
      ];
    });
  };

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

      // Navigate to next (cars) screen
      router.push("/personalise/cars");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save pets.";
      Alert.alert("Unable to save", message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formBody}>
          {/* Intro */}
          <Intro title={petsScreenCopy.title} intro={petsScreenCopy.intro} />

          {/* Pets count */}
          <QuestionColumn question={petsScreenCopy.petsCountLabel}>
            <View style={styles.pickerCard}>
              <Picker
                dropdownIconColor={palette.primary}
                mode="dropdown"
                selectedValue={String(petsDetails.length) as PetsCountValue}
                style={styles.picker}
                onValueChange={(value) => resizePets(value as PetsCountValue)}
              >
                {numberOfOptions.map((option) => (
                  <Picker.Item
                    key={option.value}
                    color={palette.primary}
                    label={option.label}
                    value={option.value}
                  />
                ))}
              </Picker>
            </View>
          </QuestionColumn>

          {petsDetails.map((pet, index) => {
            const petNumber = index + 1;

            return (
              <View key={petNumber} style={styles.petBlock}>
                {/* Pet name */}
                <QuestionColumn
                  question={petsScreenCopy.petNameLabel(petNumber)}
                >
                  <TextInput
                    style={styles.responseCard}
                    value={pet.name}
                    onChangeText={(text) => updatePet(index, { name: text })}
                    placeholder={petsScreenCopy.petNamePlaceholder}
                    placeholderTextColor={palette.muted}
                  />
                </QuestionColumn>

                {/* Pet type */}
                <QuestionColumn
                  question={petsScreenCopy.petTypeLabel(petNumber)}
                >
                  <TextInput
                    style={styles.responseCard}
                    value={pet.type}
                    onChangeText={(text) => updatePet(index, { type: text })}
                    placeholder={petsScreenCopy.petTypePlaceholder}
                    placeholderTextColor={palette.muted}
                  />
                </QuestionColumn>
              </View>
            );
          })}
        </View>

        {/* Action footer */}
        <ActionFooter
          footerText={petsScreenCopy.footer}
          nextButtonText={petsScreenCopy.nextButton}
          skipButtonText={petsScreenCopy.skipButton}
          onNext={handleSavePets}
          onSkip={() => {
            router.push("/personalise/cars");
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
    paddingTop: 30,
    paddingHorizontal: 24,
  },
  content: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingBottom: 32,
  },
  formBody: {
    gap: 26,
  },
  responseCard: {
    height: 50,
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pickerCard: {
    height: 50,
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    overflow: "hidden",
    paddingHorizontal: 8,
  },
  picker: {
    color: palette.primary,
  },
  petBlock: {
    gap: 26,
  },
});
