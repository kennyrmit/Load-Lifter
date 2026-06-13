// Tailor My Tasks — Where You Live: update home type/ownership, then regenerate household tasks.
import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { SelectField } from "@/components/personalise/shared/SelectField";
import { generateEntityTasks } from "@/lib/generateEntityTasks";
import { generateUserTasks } from "@/lib/generateTasks";
import type { OnboardingData } from "@/lib/onboarding-context";
import { supabase } from "@/lib/supabase";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert } from "react-native";

const HOME_TYPE_OPTIONS = [
  { label: "Unit", value: "unit" },
  { label: "Townhouse / House", value: "townhouse_house" },
  { label: "House with pool", value: "house_with_pool" },
] as const;

const OWNERSHIP_OPTIONS = [
  { label: "Own / Mortgage", value: "own_mortgage" },
  { label: "Rent", value: "rent" },
] as const;

function profileToOnboardingData(profile: Record<string, any>): OnboardingData {
  return {
    mentalLoadFor: profile.carries_load_for ?? [],
    hasCar: profile.has_cars ?? null,
    homeType: profile.home_type ?? null,
    homeOwnership: profile.owns_or_rents ?? null,
    livesInAustralia: profile.is_australia ? "yes" : "no",
    gender: profile.gender ?? null,
    ageBracket: profile.age_bracket ?? null,
    additionalNotes: profile.free_text ?? null,
  };
}

export default function WhereYouLive() {
  const [homeType, setHomeType] = useState("");
  const [homeOwnership, setHomeOwnership] = useState("");
  const [savedHomeType, setSavedHomeType] = useState("");
  const [savedHomeOwnership, setSavedHomeOwnership] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const { data } = await supabase
          .from("profiles")
          .select("home_type, owns_or_rents")
          .eq("id", session.user.id)
          .single();

        if (data) {
          const ht = data.home_type ?? "";
          const ho = data.owns_or_rents ?? "";
          setHomeType(ht);
          setHomeOwnership(ho);
          setSavedHomeType(ht);
          setSavedHomeOwnership(ho);
        }
      } catch (err) {
        console.error('loadProfile error:', err);
      }
    }

    loadProfile();
  }, []);

  async function performSave() {
    setIsSaving(true);
    try {
      const session = await getOrCreateSession(supabase);
      const userId = session.user.id;

      const { error: upsertError } = await supabase
        .from("profiles")
        .upsert({ id: userId, home_type: homeType, owns_or_rents: homeOwnership });

      if (upsertError) throw upsertError;

      const { data: profile, error: fetchError } = await supabase
        .from("profiles")
        .select("carries_load_for, has_cars, home_type, owns_or_rents, is_australia, gender, age_bracket, free_text")
        .eq("id", userId)
        .single();

      if (fetchError) throw fetchError;
      if (!profile) throw new Error('Profile not found');

      await generateUserTasks(profileToOnboardingData(profile));
      await generateEntityTasks(userId);

      router.back();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to save. Please try again.";
      Alert.alert("Unable to save", message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleSave() {
    if (isSaving) return;

    if (!homeType || !homeOwnership) {
      Alert.alert("Missing details", "Please select your home type and whether you own or rent.");
      return;
    }

    Alert.alert(
      "Update home details?",
      "This will refresh your task list based on your new home details. Any manually added tasks will be removed.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Save", onPress: () => void performSave() },
      ]
    );
  }

  const hasValues = homeType !== "" && homeOwnership !== "";
  const hasChanged = homeType !== savedHomeType || homeOwnership !== savedHomeOwnership;
  const isValid = hasValues && hasChanged;

  return (
    <PersonaliseScreenLayout
      title="Where you live"
      intro="Tell us about your home so we can personalise reminders around maintenance, bills, and local services."
      footerText="You can come back and update these at any time."
      nextButtonText={isSaving ? "Saving…" : "Save"}
      skipButtonText="Skip"
      onNext={handleSave}
      onSkip={() => router.back()}
      disabled={!isValid || isSaving}
    >
      <QuestionColumn question="What type of home do you live in?">
        <SelectField
          options={HOME_TYPE_OPTIONS}
          selectedValue={homeType}
          onValueChange={setHomeType}
          placeholderLabel="Select home type"
        />
      </QuestionColumn>

      <QuestionColumn question="Do you own or rent?">
        <SelectField
          options={OWNERSHIP_OPTIONS}
          selectedValue={homeOwnership}
          onValueChange={setHomeOwnership}
          placeholderLabel="Select ownership"
        />
      </QuestionColumn>
    </PersonaliseScreenLayout>
  );
}
