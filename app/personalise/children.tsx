import { ActionFooter } from "@/components/personalise/shared/ActionFooter";
import { Intro } from "@/components/personalise/shared/Intro";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { childrenScreenCopy } from "@/constants/personalise/screenCopy/childrenCopy";
import {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { useState } from "react";

import {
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

// Create 4 empty child details
function createEmptyChildrenDetails(): ChildDetails[] {
  return Array.from({ length: 4 }, () => ({ name: "", birthdate: null }));
}

export default function Children() {
  // defualt to 1 child
  const [childrenCount, setChildrenCount] = useState<ChildrenCountValue>("1");
  const [childrenDetails, setChildrenDetails] = useState<ChildDetails[]>(() =>
    createEmptyChildrenDetails(),
  );

  // Show the number of children based on the children count
  const visibleChildrenCount = Number(childrenCount);

  // Update child details
  const updateChild = (index: number, patch: Partial<ChildDetails>) => {
    setChildrenDetails((current) =>
      current.map((child, childIndex) =>
        childIndex === index ? { ...child, ...patch } : child,
      ),
    );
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
                selectedValue={childrenCount}
                style={styles.picker}
                onValueChange={(value) =>
                  setChildrenCount(value as ChildrenCountValue)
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

          {/* Dynamically render child details rows */}
          {Array.from({ length: visibleChildrenCount }, (_, index) => {
            const child = childrenDetails[index];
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
          // TODO: Add navigation
          onNext={() => {
            // router.push("/personalise/pets");
          }}
          onSkip={() => {
            // router.push("/personalise/pets");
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
