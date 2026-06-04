import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { router } from "expo-router";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { supabase } from "@/lib/supabase";

type Category = {
  label: string;
  description: string;
  iconUri: string;
  route: string;
};

const categories: Category[] = [
  {
    label: "Children",
    description: "Add names and ages so we can tailor school, health and birthday tasks.",
    iconUri: "https://pics.freeicons.io/uploads/icons/png/16409949541582985683-512.png",
    route: "/personalise/children",
  },
  {
    label: "Pets",
    description: "Add types and names so we can surface grooming, vet and registration reminders.",
    iconUri: "https://pics.freeicons.io/uploads/icons/png/8584218761644664435-512.png",
    route: "/personalise/pets",
  },
  {
    label: "Cars",
    description: "Add car type and registration details so we can surface servicing, insurance and registration reminders.",
    iconUri: "https://pics.freeicons.io/uploads/icons/png/10320105721596026964-512.png",
    route: "/personalise/cars",
  },
  {
    label: "Partner",
    description: "Add age so we can personalise health and relationship tasks.",
    iconUri: "https://pics.freeicons.io/uploads/icons/png/326301991586787866-512.png",
    route: "/personalise/partner",
  },
  {
    label: "Ageing parents",
    description: "Add names and living situations so we can support elder care, safety and health tasks.",
    iconUri: "https://pics.freeicons.io/uploads/icons/png/857844771684947811-512.png",
    route: "/personalise/parents",
  },
];

async function finishOnboarding() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return;
  const { error } = await supabase
    .from('profiles')
    .update({ onboarding_complete: true })
    .eq('id', session.user.id);
  if (error) throw error;
}

export default function Personal() {
  const handleFinish = async () => {
    try {
      await finishOnboarding();
      router.replace("/dashboard/dashboard");
    } catch {
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };

  return (
    <PersonaliseScreenLayout
      title="Let's make it personal"
      intro="Add names, ages and household details so your task list reflects your real life, not someone else's. Tap a category below to personalise your setup."
      footerText="You can come back and update these at any time."
      nextButtonText="Next"
      skipButtonText="Skip for now"
      onNext={handleFinish}
      onSkip={handleFinish}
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
            <Image source={{ uri: category.iconUri }} style={styles.icon} />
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
  icon: {
    width: 48,
    height: 48,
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