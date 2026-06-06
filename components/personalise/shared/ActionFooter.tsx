import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { Pressable, StyleSheet, Text, View } from "react-native";

type ActionFooterProps = {
  nextButtonText: string;
  skipButtonText?: string;
  footerText: string;
  onNext: () => void;
  onSkip?: () => void;
  disabled?: boolean;
};

export function ActionFooter({
  nextButtonText,
  skipButtonText,
  footerText,
  onNext,
  onSkip,
  disabled,
}: ActionFooterProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.footer}>{footerText}</Text>
      <View style={styles.buttonsContainer}>
        <Pressable style={[styles.nextButton, disabled && { opacity: 0.5 }]} onPress={onNext} disabled={disabled}>
          <Text style={styles.buttonText}>{nextButtonText}</Text>
        </Pressable>
        {skipButtonText && onSkip && (
          <Pressable style={styles.skipButton} onPress={onSkip}>
            <Text style={styles.buttonText}>{skipButtonText}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    marginHorizontal: -24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: "#C8C8C8",
  },
  footer: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: palette.secondary,
    textAlign: "center",
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "90%",
    alignSelf: "center",
    gap: 18,
  },
  nextButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.primary,
    borderRadius: 16,
  },
  skipButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.secondary,
    borderRadius: 16,
  },
  buttonText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: palette.surface,
  },
});
