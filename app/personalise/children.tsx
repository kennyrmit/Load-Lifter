import { ActionFooter } from "@/components/personalise/shared/ActionFooter";
import { Intro } from "@/components/personalise/shared/Intro";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { childrenScreenCopy } from "@/constants/personalise/screenCopy/childrenCopy";
import { supabase } from "@/lib/supabase";
import {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { useState } from "react";

import { router } from "expo-router";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CHILDREN_COUNT_OPTIONS = [
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "4+", value: "4" }, // maximum 4 children for now
] as const;

type ChildrenCountValue = (typeof CHILDREN_COUNT_OPTIONS)[number]["value"];

type ChildDetails = {
  name: string;
  birthdate: Date | null;
};

function createEmptyChild(): ChildDetails {
  return { name: "", birthdate: null };
}

export default function Children() {
  const [childrenDetails, setChildrenDetails] = useState<ChildDetails[]>(() => [
    createEmptyChild(),
  ]);
  const [isSaving, setIsSaving] = useState(false);

  const updateChild = (index: number, patch: Partial<ChildDetails>) => {
    setChildrenDetails((current) =>
      current.map((child, childIndex) =>
        childIndex === index ? { ...child, ...patch } : child,
      ),
    );
  };

  // Resize children array based on the number of children selected
  const resizeChildren = (nextCount: ChildrenCountValue) => {
    const count = Number(nextCount);

    setChildrenDetails((current) => {
      if (current.length === count) {
        return current;
      }

      if (current.length > count) {
        return current.slice(0, count);
      }

      return [
        ...current,
        ...Array.from({ length: count - current.length }, () =>
          createEmptyChild(),
        ),
      ];
    });
  };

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

  // Get or create a session
  async function getOrCreateSession() {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      throw sessionError;
    }

    if (session) {
      // Session already exists, return it
      return session;
    }

    // Create an anonymous session
    const { data, error: anonymousError } =
      await supabase.auth.signInAnonymously();

    if (anonymousError) {
      throw anonymousError;
    }

    if (!data.session) {
      throw new Error("Unable to create a test session.");
    }

    return data.session;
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
      const session = await getOrCreateSession();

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
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formBody}>
          {/* Intro */}
          <Intro
            title={childrenScreenCopy.title}
            intro={childrenScreenCopy.intro}
          />

          {/* Children count */}
          <QuestionColumn question={childrenScreenCopy.childrenCountLabel}>
            <View style={styles.pickerCard}>
              <Picker
                dropdownIconColor={palette.primary}
                mode="dropdown"
                selectedValue={
                  String(childrenDetails.length) as ChildrenCountValue
                }
                style={styles.picker}
                onValueChange={(value) =>
                  resizeChildren(value as ChildrenCountValue)
                }
              >
                {CHILDREN_COUNT_OPTIONS.map((option) => (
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

          {childrenDetails.map((child, index) => {
            const childNumber = index + 1;

            return (
              <View key={childNumber} style={styles.childBlock}>
                {/* Child name */}
                <QuestionColumn
                  question={childrenScreenCopy.childNameLabel(childNumber)}
                >
                  <TextInput
                    style={styles.responseCard}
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
                    style={styles.responseCard}
                  >
                    {child.birthdate ? (
                      <Text style={styles.responseText}>
                        {child.birthdate.toLocaleDateString("en-AU")}
                      </Text>
                    ) : (
                      <Text style={styles.placeholderText}>
                        {childrenScreenCopy.datePickerPlaceholder}
                      </Text>
                    )}
                  </Pressable>
                </QuestionColumn>
              </View>
            );
          })}
        </View>

        {/* Action footer */}
        <ActionFooter
          footerText={childrenScreenCopy.footer}
          nextButtonText={childrenScreenCopy.nextButton}
          skipButtonText={childrenScreenCopy.skipButton}
          onNext={handleSaveChildren}
          onSkip={() => {
            router.push("/personalise/pets");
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
  childBlock: {
    gap: 26,
  },
  responseText: {
    color: palette.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.regular,
  },
  placeholderText: {
    color: palette.muted,
    lineHeight: 22,
    fontFamily: fonts.regular,
  },
});
