import { ActionFooter } from "@/components/personalise/shared/ActionFooter";
import { Intro } from "@/components/personalise/shared/Intro";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { palette } from "@/constants/palette";
import { supabase } from "@/lib/supabase";
import { Picker } from "@react-native-picker/picker";
import { useState } from "react";

import { partnerScreenCopy } from "@/constants/personalise/screenCopy/partnerCopy";
import {
  ageBracketOptions,
  partnerGenderOptions,
} from "@/constants/personalise/shared/dropdownOption";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type PartnerGenderValue = (typeof partnerGenderOptions)[number]["value"];
type AgeBracketValue = (typeof ageBracketOptions)[number]["value"];
type PartnerDetails = {
  age_bracket: string;
  gender: string;
};

function createEmptyPartner(): PartnerDetails {
  return { age_bracket: "", gender: "" };
}

export default function Partner() {
  const [partnerDetails, setPartnerDetails] = useState<PartnerDetails>(() =>
    createEmptyPartner(),
  );
  const [isSaving, setIsSaving] = useState(false);
  const updatePartner = (patch: Partial<PartnerDetails>) => {
    setPartnerDetails((current) => ({ ...current, ...patch }));
  };

  // Save partner details
  async function handleSavePartner() {
    if (isSaving) {
      return;
    }

    // Check if any partner are missing details
    const hasIncompletePartner =
      !partnerDetails.age_bracket.trim() || !partnerDetails.gender.trim();

    if (hasIncompletePartner) {
      Alert.alert("Missing details", "Please complete all details.");
      return;
    }

    setIsSaving(true);

    try {
      // Get or create a session
      const session = await getOrCreateSession(supabase);

      // Get user ID from session
      const userId = session.user.id;
      const rows = {
        user_id: userId,
        age_bracket: partnerDetails.age_bracket.trim(),
        gender: partnerDetails.gender.trim(),
      };

      // Delete existing partner details to prevent duplicates
      const { error: deleteError } = await supabase
        .from("partner")
        .delete()
        .eq("user_id", userId);

      // If error deleting existing partner details, throw it
      if (deleteError) {
        throw deleteError;
      }

      const { error: insertError } = await supabase
        .from("partner")
        .insert(rows);

      if (insertError) {
        throw insertError;
      }

      // Navigate to next (parents) screen
      router.push("/personalise/parents");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save partner.";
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
          <Intro
            title={partnerScreenCopy.title}
            intro={partnerScreenCopy.intro}
          />
          <QuestionColumn question={partnerScreenCopy.partnerAgeBracketLabel}>
            <View style={styles.pickerCard}>
              <Picker
                dropdownIconColor={palette.primary}
                mode="dropdown"
                selectedValue={partnerDetails.age_bracket}
                style={styles.picker}
                onValueChange={(value) =>
                  updatePartner({ age_bracket: value as AgeBracketValue })
                }
              >
                <Picker.Item
                  color={palette.muted}
                  label={partnerScreenCopy.ageBracketPlaceholder}
                  value=""
                />
                {ageBracketOptions.map((option) => (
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
          <QuestionColumn question={partnerScreenCopy.partnerGenderLabel}>
            <View style={styles.pickerCard}>
              <Picker
                dropdownIconColor={palette.primary}
                mode="dropdown"
                selectedValue={partnerDetails.gender}
                style={styles.picker}
                onValueChange={(value) =>
                  updatePartner({ gender: value as PartnerGenderValue })
                }
              >
                <Picker.Item
                  color={palette.muted}
                  label={partnerScreenCopy.genderPlaceholder}
                  value=""
                />
                {partnerGenderOptions.map((option) => (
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
        </View>

        {/* Action footer */}
        <ActionFooter
          footerText={partnerScreenCopy.footer}
          nextButtonText={partnerScreenCopy.nextButton}
          skipButtonText={partnerScreenCopy.skipButton}
          onNext={handleSavePartner}
          onSkip={() => {
            router.push("/personalise/parents");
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
});
