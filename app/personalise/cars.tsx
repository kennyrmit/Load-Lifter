import { formStyles } from "@/components/personalise/shared/formStyles";
import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { SelectField } from "@/components/personalise/shared/SelectField";
import { supabase } from "@/lib/supabase";
import { useState } from "react";

import { palette } from "@/constants/palette";
import { carsScreenCopy } from "@/constants/personalise/screenCopy/carsCopy";
import { numberOfOptions } from "@/constants/personalise/shared/dropdownOption";
import { useResizableList } from "@/hooks/useResizableList";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, TextInput, View } from "react-native";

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
  const {
    items: carsDetails,
    updateItem: updateCar,
    resizeItems: resizeCars,
  } = useResizableList<CarDetails>({ createEmptyItem: createEmptyCar });
  const [isSaving, setIsSaving] = useState(false);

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
    <PersonaliseScreenLayout
      title={carsScreenCopy.title}
      intro={carsScreenCopy.intro}
      footerText={carsScreenCopy.footer}
      nextButtonText={carsScreenCopy.nextButton}
      skipButtonText={carsScreenCopy.skipButton}
      onNext={handleSaveCars}
      onSkip={() => {
        router.push("/personalise/partner");
      }}
    >
      <SelectField<CarsCountValue>
        question={carsScreenCopy.carsCountLabel}
        selectedValue={String(carsDetails.length) as CarsCountValue}
        options={numberOfOptions}
        onValueChange={resizeCars}
      />

      {carsDetails.map((car, index) => {
        const carNumber = index + 1;

        return (
          <View key={carNumber} style={formStyles.itemBlock}>
            <QuestionColumn question={carsScreenCopy.carMakeLabel(carNumber)}>
              <TextInput
                style={formStyles.responseCard}
                value={car.make}
                onChangeText={(text) => updateCar(index, { make: text })}
                placeholder={carsScreenCopy.carMakePlaceholder}
                placeholderTextColor={palette.muted}
              />
            </QuestionColumn>

            <QuestionColumn
              question={carsScreenCopy.carRegistrationLabel(carNumber)}
            >
              <TextInput
                style={formStyles.responseCard}
                value={car.registration_due}
                onChangeText={(text) =>
                  updateCar(index, { registration_due: text })
                }
                placeholder={carsScreenCopy.carRegistrationPlaceholder}
                placeholderTextColor={palette.muted}
              />
            </QuestionColumn>

            <QuestionColumn
              question={carsScreenCopy.carInsuranceLabel(carNumber)}
            >
              <TextInput
                style={formStyles.responseCard}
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
    </PersonaliseScreenLayout>
  );
}
