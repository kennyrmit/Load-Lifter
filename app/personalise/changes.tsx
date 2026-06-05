import { PersonaliseScreenLayout } from "@/components/personalise/shared/PersonaliseScreenLayout";
import { router } from "expo-router";
import { Text, StyleSheet } from "react-native";
import { palette } from "@/constants/palette";
import { fonts } from "@/constants/fonts";

export default function Changes() {
  return (
    <PersonaliseScreenLayout
      title="Changes to People & Pets"
      intro="Let us know about any changes to your household — new additions, life events, or updates — so your task list stays current."
      footerText="You can come back and update these at any time."
      nextButtonText="Done"
      onNext={() => router.back()}
      onSkip={() => router.back()}
    >
      <Text style={styles.comingSoon}>More details coming soon.</Text>
    </PersonaliseScreenLayout>
  );
}

const styles = StyleSheet.create({
  comingSoon: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: palette.muted,
    textAlign: "center",
    marginTop: 24,
  },
});
