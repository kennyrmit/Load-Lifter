// "Let's Make It Personal" hub: post-onboarding personalisation entry point that triggers
// task generation for the user once their profile details are set.
import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { supabase } from "@/lib/supabase";
import { generateTasksForUser } from "@/lib/generateTasks";

type Category = {
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
};

const categories: Category[] = [
  {
    label: "Children",
    description: "Add names and ages so we can tailor school, health and birthday tasks.",
    icon: "people-outline",
    route: "/personalise/children",
  },
  {
    label: "Pets",
    description: "Add types and names so we can surface grooming, vet and registration reminders.",
    icon: "paw-outline",
    route: "/personalise/pets",
  },
  {
    label: "Cars",
    description: "Add car type and registration details so we can surface servicing, insurance and registration reminders.",
    icon: "car-outline",
    route: "/personalise/cars",
  },
  {
    label: "Partner",
    description: "Add age so we can personalise health and relationship tasks.",
    icon: "heart-outline",
    route: "/personalise/partner",
  },
  {
    label: "Ageing parents",
    description: "Add names and living situations so we can support elder care, safety and health tasks.",
    icon: "walk-outline",
    route: "/personalise/parents",
  },
  {
    label: "Sports & Hobbies",
    description: "Add sports and activities so we can handle registrations, schedules, equipment and weekly routines.",
    icon: "trophy-outline",
    route: "/personalise/sports",
  },
];

async function finishOnboarding(): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('No active session');
  const { error } = await supabase
    .from('profiles')
    .update({ onboarding_complete: true })
    .eq('id', session.user.id);
  if (error) throw error;
  return session.user.id;
}

export default function Personal() {
  const [loading, setLoading] = useState(false);

  const handleFinish = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const userId = await finishOnboarding();
      await generateTasksForUser(userId);
      router.replace("/dashboard/dashboard");
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PersonaliseScreenLayout
      title="Let's make it personal"
      intro="Add names, ages and household details so your task list reflects your real life, not someone else's. Tap a category below to personalise your setup."
      footerText="You can come back and update these at any time."
      nextButtonText={loading ? "Saving…" : "Next"}
      disabled={loading}
      onNext={handleFinish}
    >
      <View style={styles.categoriesList}>
        {categories.map((category) => (
          <Pressable
            key={category.label}
            style={({ pressed }) => [
              styles.categoryCard,
              pressed && styles.categoryCardPressed,
            ]}
            onPress={() => router.push(category.route as any)}
          >
            <View style={styles.iconContainer}>
              <Ionicons name={category.icon} size={26} color={palette.surface} />
            </View>
            <View style={styles.categoryText}>
              <Text style={styles.categoryLabel}>{category.label}</Text>
              <Text style={styles.categoryDescription}>{category.description}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </PersonaliseScreenLayout>
  );
}

const styles = StyleSheet.create({
  categoriesList: {
    gap: 12,
  },
  categoryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: palette.responseCard,
    borderRadius: 16,
    padding: 16,
  },
  categoryCardPressed: {
    opacity: 0.7,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: palette.success,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryText: {
    flex: 1,
    gap: 4,
  },
  categoryLabel: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: palette.primary,
  },
  categoryDescription: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: palette.secondary,
  },
});