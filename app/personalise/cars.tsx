import { ActionFooter } from "@/components/personalise/shared/ActionFooter";
import { Intro } from "@/components/personalise/shared/Intro";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { palette } from "@/constants/palette";
import { supabase } from "@/lib/supabase";
import { Picker } from "@react-native-picker/picker";
import { useState } from "react";

import { carsScreenCopy } from "@/constants/personalise/screenCopy/carsCopy";
import { numberOfOptions } from "@/constants/personalise/shared/dropdownOption";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type CarsCountValue = (typeof numberOfOptions)[number]["value"];
type CarDetails = {
  make: string;
  registration_due: string;
  insurance_due: string;
};

function createEmptyCar(): CarDetails {
  return { make: "", registration_due: "", insurance_due: "" };
}

export default function Cars() {
  const [carsDetails, setCarsDetails] = useState<CarDetails[]>(() => [
    createEmptyCar(),
  ]);
  const [isSaving, setIsSaving] = useState(false);
  const updateCar = (index: number, patch: Partial<CarDetails>) => {
    setCarsDetails((current) =>
      current.map((car, carIndex) =>
        carIndex === index ? { ...car, ...patch } : car,
      ),
    );
  };
  // Resize cars array based on the number of cars selected
  const resizeCars = (nextCount: CarsCountValue) => {
    const count = Number(nextCount);
    setCarsDetails((current) => {
      if (current.length === count) {
        return current;
      }
      if (current.length > count) {
        return current.slice(0, count);
      }
      return [
        ...current,
        ...Array.from({ length: count - current.length }, () =>
          createEmptyCar(),
        ),
      ];
    });
  };

  // Save cars details
  async function handleSaveCars() {
    if (isSaving) {
      return;
    }

    // Check if any cars are missing details
    const hasIncompleteCar = carsDetails.some(
      (car) =>
        !car.make.trim() ||
        !car.registration_due.trim() ||
        !car.insurance_due.trim(),
    );

    if (hasIncompleteCar) {
      Alert.alert(
        "Missing details",
        "Please complete make, registration and insurance for all cars.",
      );
      return;
    }

    setIsSaving(true);

    try {
      // Get or create a session
      const session = await getOrCreateSession(supabase);

      // Get user ID from session
      const userId = session.user.id;
      // Filter cars details to only include cars with a make, registration and insurance
      const rows = carsDetails
        .filter(
          (car) =>
            car.make.trim() &&
            car.registration_due.trim() &&
            car.insurance_due.trim(),
        )
        .map((car) => ({
          user_id: userId,
          make: car.make.trim(),
          registration_due: car.registration_due.trim(),
          insurance_due: car.insurance_due.trim(),
        }));

      // Delete existing cars details, to prevent duplicates
      const { error: deleteError } = await supabase
        .from("cars")
        .delete()
        .eq("user_id", userId);

      // If error deleting existing cars details, throw it
      if (deleteError) {
        throw deleteError;
      }

      // Insert cars details
      if (rows.length > 0) {
        const { error: insertError } = await supabase.from("cars").insert(rows);

        if (insertError) {
          throw insertError;
        }
      }

      // Navigate to next (partner) screen
      router.push("/personalise/partner");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save cars.";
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
          <Intro title={carsScreenCopy.title} intro={carsScreenCopy.intro} />

          {/* Cars count */}
          <QuestionColumn question={carsScreenCopy.carsCountLabel}>
            <View style={styles.pickerCard}>
              <Picker
                dropdownIconColor={palette.primary}
                mode="dropdown"
                selectedValue={String(carsDetails.length) as CarsCountValue}
                style={styles.picker}
                onValueChange={(value) => resizeCars(value as CarsCountValue)}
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

          {carsDetails.map((car, index) => {
            const carNumber = index + 1;

            return (
              <View key={carNumber} style={styles.carBlock}>
                {/* Car make */}
                <QuestionColumn
                  question={carsScreenCopy.carMakeLabel(carNumber)}
                >
                  <TextInput
                    style={styles.responseCard}
                    value={car.make}
                    onChangeText={(text) => updateCar(index, { make: text })}
                    placeholder={carsScreenCopy.carMakePlaceholder}
                    placeholderTextColor={palette.muted}
                  />
                </QuestionColumn>

                {/* Car registration */}
                <QuestionColumn
                  question={carsScreenCopy.carRegistrationLabel(carNumber)}
                >
                  <TextInput
                    style={styles.responseCard}
                    value={car.registration_due}
                    onChangeText={(text) =>
                      updateCar(index, { registration_due: text })
                    }
                    placeholder={carsScreenCopy.carRegistrationPlaceholder}
                    placeholderTextColor={palette.muted}
                  />
                </QuestionColumn>

                {/* Car insurance */}
                <QuestionColumn
                  question={carsScreenCopy.carInsuranceLabel(carNumber)}
                >
                  <TextInput
                    style={styles.responseCard}
                    value={car.insurance_due}
                    onChangeText={(text) =>
                      updateCar(index, { insurance_due: text })
                    }
                    placeholder={carsScreenCopy.carInsurancePlaceholder}
                    placeholderTextColor={palette.muted}
                  />
                </QuestionColumn>
              </View>
            );
          })}
        </View>

        {/* Action footer */}
        <ActionFooter
          footerText={carsScreenCopy.footer}
          nextButtonText={carsScreenCopy.nextButton}
          skipButtonText={carsScreenCopy.skipButton}
          onNext={handleSaveCars}
          onSkip={() => {
            router.push("/personalise/partner");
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
  carBlock: {
    gap: 26,
  },
});
