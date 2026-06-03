import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { StyleSheet, Text, View } from "react-native";

type QuestionColumnProps = {
  question: string;
  children: React.ReactNode;
};

export function QuestionColumn({ question, children }: QuestionColumnProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.question}>{question}</Text>
      <View style={styles.response}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "stretch",
    gap: 16,
  },
  question: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: palette.primary,
  },
  response: {
    flex: 1,
  },
});
