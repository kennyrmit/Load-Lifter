import { palette } from "@/constants/palette";
import { childrenScreenCopy } from "@/constants/personalise/screenCopy/childrenCopy";
import { supabase } from "@/lib/supabase";
import {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useState } from "react";

import { formStyles } from "@/components/personalise/shared/formStyles";
import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { SelectField } from "@/components/personalise/shared/SelectField";
import { numberOfOptions } from "@/constants/personalise/shared/dropdownOption";
import { useResizableList } from "@/hooks/useResizableList";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, Pressable, Text, TextInput, View } from "react-native";

type ChildrenCountValue = (typeof numberOfOptions)[number]["value"];

type ChildDetails = {
  name: string;
  birthdate: Date | null;
};

function createEmptyChild(): ChildDetails {
  return { name: "", birthdate: null };
}

export default function Children() {
  const {
    items: childrenDetails,
    updateItem: updateChild,
    resizeItems: resizeChildren,
  } = useResizableList<ChildDetails>({
    createEmptyItem: createEmptyChild,
  });
  const [isSaving, setIsSaving] = useState(false);

  function getTodayEnd() {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return today;
  }

  function handleOpenBirthdatePicker(index: number) {
    const selectedBirthdate =
      childrenDetails[index]?.birthdate ?? getTodayEnd();

    DateTimePickerAndroid.open({
      value: selectedBirthdate,
      mode: "date",
      maximumDate: getTodayEnd(),
      onChange: (event, date) => handleBirthdateChange(index, event, date),
    });
  }

  function handleBirthdateChange(
    index: number,
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) {
    if (event.type === "dismissed" || !selectedDate) {
      return;
    }

    updateChild(index, { birthdate: selectedDate });
  }

  // Format date for Supabase
  function formatDateForSupabase(date: Date) {
    return date.toISOString().slice(0, 10);
  }

  // Save children details
  async function handleSaveChildren() {
    if (isSaving) {
      return;
    }

    // Check if any children are missing details
    const hasIncompleteChild = childrenDetails.some(
      (child) => !child.name.trim() || !child.birthdate,
    );

    if (hasIncompleteChild) {
      Alert.alert(
        "Missing details",
        "Please complete name and birthdate for all children.",
      );
      return;
    }

    setIsSaving(true);

    try {
      // Get or create a session
      const session = await getOrCreateSession(supabase);

      // Get user ID from session
      const userId = session.user.id;
      // Filter children details to only include children with a name and birthdate and format the birthdate for Supabase
      const rows = childrenDetails
        .filter((child) => child.name.trim() && child.birthdate)
        .map((child) => ({
          user_id: userId,
          name: child.name.trim(),
          birthdate: formatDateForSupabase(child.birthdate!),
        }));

      // Delete existing children details, to prevent duplicates
      const { error: deleteError } = await supabase
        .from("children")
        .delete()
        .eq("user_id", userId);

      // If error deleting existing children details, throw it
      if (deleteError) {
        throw deleteError;
      }

      // Insert children details
      if (rows.length > 0) {
        const { error: insertError } = await supabase
          .from("children")
          .insert(rows);

        if (insertError) {
          throw insertError;
        }
      }

      // Navigate to pets screen
      router.push("/personalise/pets");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save children.";
      Alert.alert("Unable to save", message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <PersonaliseScreenLayout
      title={childrenScreenCopy.title}
      intro={childrenScreenCopy.intro}
      footerText={childrenScreenCopy.footer}
      nextButtonText={childrenScreenCopy.nextButton}
      skipButtonText={childrenScreenCopy.skipButton}
      onNext={handleSaveChildren}
      onSkip={() => {
        router.push("/personalise/pets");
      }}
    >
      {/* Children count */}
      <SelectField
        question={childrenScreenCopy.childrenCountLabel}
        options={numberOfOptions}
        selectedValue={String(childrenDetails.length) as ChildrenCountValue}
        onValueChange={resizeChildren}
      />

      {childrenDetails.map((child, index) => {
        const childNumber = index + 1;

        return (
          <View key={childNumber} style={formStyles.itemBlock}>
            {/* Child name */}
            <QuestionColumn
              question={childrenScreenCopy.childNameLabel(childNumber)}
            >
              <TextInput
                style={formStyles.responseCard}
                value={child.name}
                onChangeText={(text) => updateChild(index, { name: text })}
                placeholder={childrenScreenCopy.childNamePlaceholder}
                placeholderTextColor={palette.muted}
              />
            </QuestionColumn>

            {/* Child birthdate */}
            <QuestionColumn
              question={childrenScreenCopy.childBirthdateLabel(childNumber)}
            >
              <Pressable
                onPress={() => handleOpenBirthdatePicker(index)}
                style={formStyles.responseCard}
              >
                {child.birthdate ? (
                  <Text>{child.birthdate.toLocaleDateString("en-AU")}</Text>
                ) : (
                  <Text style={formStyles.placeholderText}>
                    {childrenScreenCopy.datePickerPlaceholder}
                  </Text>
                )}
              </Pressable>
            </QuestionColumn>
          </View>
        );
      })}
    </PersonaliseScreenLayout>
  );
}
