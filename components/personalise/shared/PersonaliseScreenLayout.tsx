import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionFooter } from "./ActionFooter";
import { Intro } from "./Intro";
import { formStyles } from "./formStyles";

type PersonaliseScreenLayoutProps = {
  title: string;
  intro: string;
  footerText: string;
  nextButtonText: string;
  skipButtonText?: string;
  onNext: () => void;
  onSkip?: () => void;
  disabled?: boolean;
  children: React.ReactNode;
};

export function PersonaliseScreenLayout({
  title,
  intro,
  footerText,
  nextButtonText,
  skipButtonText,
  onNext,
  onSkip,
  disabled,
  children,
}: PersonaliseScreenLayoutProps) {
  return (
    <SafeAreaView style={formStyles.safeArea}>
      <ScrollView
        contentContainerStyle={formStyles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={formStyles.formBody}>
          {/* Intro */}
          <Intro title={title} intro={intro} />
          {/* Form content */}
          {children}
        </View>
      </ScrollView>

      <ActionFooter
        footerText={footerText}
        nextButtonText={nextButtonText}
        skipButtonText={skipButtonText}
        onNext={onNext}
        onSkip={onSkip}
        disabled={disabled}
      />
    </SafeAreaView>
  );
}
