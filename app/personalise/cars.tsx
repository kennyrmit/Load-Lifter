// Tailor My Tasks - Cars: add/edit cars so car-scoped tasks (servicing, rego) generate per car.
import { formStyles } from "@/components/personalise/shared/formStyles";
import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { QuestionColumn } from "@/components/personalise/shared/questionColumn";
import { SelectField } from "@/components/personalise/shared/SelectField";
import { supabase } from "@/lib/supabase";
import { useState } from "react";

import { palette } from "@/constants/palette";
import { carsScreenCopy } from "@/constants/personalise/screenCopy/carsCopy";
import {
  monthDropdownOptions,
  numberOfOptions,
} from "@/constants/personalise/shared/dropdownOption";
import { useResizableList } from "@/hooks/useResizableList";
import { generateEntityTasks } from "@/lib/generateEntityTasks";
import { getOrCreateSession } from "@/services/auth";
import { router } from "expo-router";
import { Alert, TextInput, View } from "react-native";

type CarsCountValue = (typeof numberOfOptions)[number]["value"];
type CarDetails = {
  make: string;
  registration_due_month: number | null;
  insurance_due_month: number | null;
};

function createEmptyCar(): CarDetails {
  return { make: "", registration_due_month: null, insurance_due_month: null };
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
        !car.registration_due_month ||
        !car.insurance_due_month,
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
            car.registration_due_month &&
            car.insurance_due_month,
        )
        .map((car) => ({
          user_id: userId,
          make: car.make.trim(),
          registration_due_month: car.registration_due_month,
          insurance_due_month: car.insurance_due_month,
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

      await generateEntityTasks(userId);

      // Navigate to next (partner) screen
      router.back();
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
      nextButtonText={isSaving ? "Saving…" : carsScreenCopy.nextButton}
      skipButtonText={carsScreenCopy.skipButton}
      onNext={handleSaveCars}
      disabled={isSaving}
      onSkip={() => {
        router.back();
      }}
    >
      <SelectField
        question={carsScreenCopy.carsCountLabel}
        selectedValue={String(carsDetails.length) as CarsCountValue}
        options={numberOfOptions}
        onValueChange={resizeCars}
      />

      {carsDetails.map((car, index) => {
        const carNumber = index + 1;

        return (
          <View key={`car-${index}`} style={formStyles.itemBlock}>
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
              <SelectField
                options={monthDropdownOptions}
                placeholderLabel={carsScreenCopy.carRegistrationPlaceholder}
                selectedValue={car.registration_due_month ?? ""}
                onValueChange={(value) =>
                  updateCar(index, { registration_due_month: value as number })
                }
              />
            </QuestionColumn>

            <QuestionColumn
              question={carsScreenCopy.carInsuranceLabel(carNumber)}
            >
              <SelectField
                options={monthDropdownOptions}
                placeholderLabel={carsScreenCopy.carInsurancePlaceholder}
                selectedValue={car.insurance_due_month ?? ""}
                onValueChange={(value) =>
                  updateCar(index, { insurance_due_month: value as number })
                }
              />
            </QuestionColumn>
          </View>
        );
      })}
    </PersonaliseScreenLayout>
  );
}
