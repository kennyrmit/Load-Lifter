import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { StyleSheet, Text, View } from "react-native";

type TaskCreationQuestionRowProps = {
  question: string;
  children: React.ReactNode;
  error?: string;
};

export function TaskCreationQuestionRow({
  question,
  children,
  error,
}: TaskCreationQuestionRowProps) {
  return (
    <View>
      <View style={styles.row}>
        <View style={styles.questionCard}>
          <Text style={styles.questionText}>{question}</Text>
        </View>
        <View style={styles.responseCard}>{children}</View>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 20,
  },
  questionCard: {
    width: 130,
    minHeight: 75,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.questionCard,
    borderRadius: 16,
    padding: 10,
  },
  questionText: {
    fontSize: 14,
    color: palette.surface,
    textAlign: "center",
    lineHeight: 18,
    fontFamily: fonts.semibold,
  },
  responseCard: {
    flex: 1,
  },
  error: {
    color: palette.error,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fonts.regular,
  },
});
