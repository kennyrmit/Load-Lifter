import { taskCreationFonts } from "@/constants/taskCreation/taskCreationFonts";
import { taskCreationPalette } from "@/constants/taskCreation/taskCreationPalette";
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
    backgroundColor: taskCreationPalette.questionCard,
    borderRadius: 16,
    padding: 10,
  },
  questionText: {
    fontSize: 14,
    color: "#FFFFFF",
    textAlign: "center",
    lineHeight: 18,
    fontFamily: taskCreationFonts.semibold,
  },
  responseCard: {
    flex: 1,
  },
  error: {
    color: taskCreationPalette.error,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: taskCreationFonts.regular,
  },
});
