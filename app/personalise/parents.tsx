import { ActionFooter } from "@/components/personalise/shared/ActionFooter";
import { Intro } from "@/components/personalise/shared/Intro";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { palette } from "@/constants/palette";
import { supabase } from "@/lib/supabase";
import { Picker } from "@react-native-picker/picker";
import { useState } from "react";

import { parentsScreenCopy } from "@/constants/personalise/screenCopy/parentsCopy";
import { numberOfOptions } from "@/constants/personalise/shared/dropdownOption";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ParentsCountValue = (typeof numberOfOptions)[number]["value"];
type ParentDetails = {
  name: string;
  needs: string | null;
};

function createEmptyParent(): ParentDetails {
  return { name: "", needs: null };
}

export default function Parents() {
  const [parentsDetails, setParentsDetails] = useState<ParentDetails[]>(() => [
    createEmptyParent(),
  ]);
  const [isSaving, setIsSaving] = useState(false);
  const updateParent = (index: number, patch: Partial<ParentDetails>) => {
    setParentsDetails((current) =>
      current.map((parent, parentIndex) =>
        parentIndex === index ? { ...parent, ...patch } : parent,
      ),
    );
  };
  // Resize parents array based on the number of parents selected
  const resizeParents = (nextCount: ParentsCountValue) => {
    const count = Number(nextCount);
    setParentsDetails((current) => {
      if (current.length === count) {
        return current;
      }
      if (current.length > count) {
        return current.slice(0, count);
      }
      return [
        ...current,
        ...Array.from({ length: count - current.length }, () =>
          createEmptyParent(),
        ),
      ];
    });
  };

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
      Alert.alert(
        "Missing details",
        "Please complete details for all parents.",
      );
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

      //TODO: Navigate to next (sports) screen
      router.push("/");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save parents.";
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
            title={parentsScreenCopy.title}
            intro={parentsScreenCopy.intro}
          />

          {/* Parents count */}
          <QuestionColumn question={parentsScreenCopy.parentsCountLabel}>
            <View style={styles.pickerCard}>
              <Picker
                dropdownIconColor={palette.primary}
                mode="dropdown"
                selectedValue={
                  String(parentsDetails.length) as ParentsCountValue
                }
                style={styles.picker}
                onValueChange={(value) =>
                  resizeParents(value as ParentsCountValue)
                }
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

          {parentsDetails.map((parent, index) => {
            const parentNumber = index + 1;

            return (
              <View key={parentNumber} style={styles.parentBlock}>
                {/* Parent name */}
                <QuestionColumn
                  question={parentsScreenCopy.parentNameLabel(parentNumber)}
                >
                  <TextInput
                    style={styles.responseCard}
                    value={parent.name}
                    onChangeText={(text) => updateParent(index, { name: text })}
                    placeholder={parentsScreenCopy.parentNamePlaceholder}
                    placeholderTextColor={palette.muted}
                  />
                </QuestionColumn>

                {/* Parent needs */}
                <QuestionColumn
                  question={parentsScreenCopy.parentNeedsLabel(parentNumber)}
                >
                  <TextInput
                    style={styles.responseCard}
                    value={parent.needs ?? undefined}
                    onChangeText={(text) =>
                      updateParent(index, { needs: text ?? null })
                    }
                    placeholder={parentsScreenCopy.parentNeedsPlaceholder}
                    placeholderTextColor={palette.muted}
                  />
                </QuestionColumn>
              </View>
            );
          })}
        </View>

        {/* Action footer */}
        <ActionFooter
          footerText={parentsScreenCopy.footer}
          nextButtonText={parentsScreenCopy.nextButton}
          skipButtonText={parentsScreenCopy.skipButton}
          onNext={handleSaveParents}
          onSkip={() => {
            //TODO: Navigate to next (sports) screen
            router.push("/");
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
  parentBlock: {
    gap: 26,
  },
});
