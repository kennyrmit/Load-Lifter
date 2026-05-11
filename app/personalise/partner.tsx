import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { SelectField } from "@/components/personalise/shared/SelectField";
import { supabase } from "@/lib/supabase";
import { useState } from "react";

import { partnerScreenCopy } from "@/constants/personalise/screenCopy/partnerCopy";
import {
  ageBracketOptions,
  partnerGenderOptions,
} from "@/constants/personalise/shared/dropdownOption";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert } from "react-native";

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
    <PersonaliseScreenLayout
      title={partnerScreenCopy.title}
      intro={partnerScreenCopy.intro}
      footerText={partnerScreenCopy.footer}
      nextButtonText={partnerScreenCopy.nextButton}
      skipButtonText={partnerScreenCopy.skipButton}
      onNext={handleSavePartner}
      onSkip={() => {
        router.push("/personalise/parents");
      }}
    >
      <SelectField<AgeBracketValue>
        question={partnerScreenCopy.partnerAgeBracketLabel}
        selectedValue={partnerDetails.age_bracket as AgeBracketValue}
        options={ageBracketOptions}
        placeholderLabel={partnerScreenCopy.ageBracketPlaceholder}
        onValueChange={(value) => updatePartner({ age_bracket: value })}
      />
      <SelectField<PartnerGenderValue>
        question={partnerScreenCopy.partnerGenderLabel}
        selectedValue={partnerDetails.gender as PartnerGenderValue}
        options={partnerGenderOptions}
        placeholderLabel={partnerScreenCopy.genderPlaceholder}
        onValueChange={(value) => updatePartner({ gender: value })}
      />
    </PersonaliseScreenLayout>
  );
}
