// Tailor My Tasks — Children: add/edit children so child-scoped tasks generate per child.
import { palette } from "@/constants/palette";
import { childrenScreenCopy } from "@/constants/personalise/screenCopy/childrenCopy";
import { supabase } from "@/lib/supabase";
import { useState } from "react";

import { formStyles } from "@/components/personalise/shared/formStyles";
import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { SelectField } from "@/components/personalise/shared/SelectField";
import { numberOfOptions } from "@/constants/personalise/shared/dropdownOption";
import { useResizableList } from "@/hooks/useResizableList";
import { generateEntityTasks } from "@/lib/generateEntityTasks";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, StyleSheet, TextInput, View } from "react-native";

type ChildrenCountValue = (typeof numberOfOptions)[number]["value"];

type ChildDetails = {
  name: string;
  birthMonth: string;
  birthYear: string;
};

function createEmptyChild(): ChildDetails {
  return { name: "", birthMonth: "", birthYear: "" };
}

// Month options for the birth month picker
const monthOptions = Array.from({ length: 12 }, (_, index) => {
  const value = String(index + 1).padStart(2, "0");

  return { label: value, value };
});

// Year options for the birth year picker
const yearOptions = Array.from({ length: 100 }, (_, index) => {
  const value = String(new Date().getFullYear() - index);

  return { label: value, value };
});

export default function Children() {
  const {
    items: childrenDetails,
    updateItem: updateChild,
    resizeItems: resizeChildren,
  } = useResizableList<ChildDetails>({
    createEmptyItem: createEmptyChild,
  });
  const [isSaving, setIsSaving] = useState(false);

  // Save children details
  async function handleSaveChildren() {
    if (isSaving) {
      return;
    }

    // Check if any children are missing details
    const hasIncompleteChild = childrenDetails.some(
      (child) => !child.name.trim() || !child.birthYear || !child.birthMonth,
    );

    if (hasIncompleteChild) {
      Alert.alert(
        "Missing details",
        "Please complete each child's name, birth year, and birth month.",
      );
      return;
    }

    setIsSaving(true);

    try {
      // Get or create a session
      const session = await getOrCreateSession(supabase);

      // Get user ID from session
      const userId = session.user.id;
      // Filter children details to only include children with a name and complete birth fields
      const rows = childrenDetails
        .filter(
          (child) => child.name.trim() && child.birthYear && child.birthMonth,
        )
        .map((child) => ({
          user_id: userId,
          name: child.name.trim(),
          birth_year: child.birthYear ? Number(child.birthYear) : null,
          birth_month: child.birthMonth ? Number(child.birthMonth) : null,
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

      await generateEntityTasks(userId);

      // Navigate to pets screen
      router.back();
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
      nextButtonText={isSaving ? "Saving…" : childrenScreenCopy.nextButton}
      skipButtonText={childrenScreenCopy.skipButton}
      disabled={isSaving}
      onNext={handleSaveChildren}
      onSkip={() => {
        router.back();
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
          <View key={`child-${index}`} style={formStyles.itemBlock}>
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

            {/* Child birth details */}
            <QuestionColumn
              question={childrenScreenCopy.childBirthdateLabel(childNumber)}
            >
              <View style={styles.birthdateRow}>
                <SelectField
                  containerStyle={styles.birthdatePicker}
                  options={yearOptions}
                  selectedValue={child.birthYear}
                  onValueChange={(value) =>
                    updateChild(index, { birthYear: value })
                  }
                  placeholderLabel={childrenScreenCopy.birthYearPlaceholder}
                />

                <SelectField
                  containerStyle={styles.birthdatePicker}
                  options={monthOptions}
                  selectedValue={child.birthMonth}
                  onValueChange={(value) =>
                    updateChild(index, { birthMonth: value })
                  }
                  placeholderLabel={childrenScreenCopy.birthMonthPlaceholder}
                />
              </View>
            </QuestionColumn>
          </View>
        );
      })}
    </PersonaliseScreenLayout>
  );
}

const styles = StyleSheet.create({
  birthdateRow: {
    flexDirection: "row",
    gap: 12,
  },
  birthdatePicker: {
    flex: 1,
  },
});
