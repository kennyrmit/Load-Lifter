import { taskCreationCopy } from "@/constants/taskCreation/taskCreationCopy";
import { taskCreationFonts } from "@/constants/taskCreation/taskCreationFonts";
import { taskCreationPalette } from "@/constants/taskCreation/taskCreationPalette";
import { StyleSheet, Text, View } from "react-native";

type TaskCreationIntroProps = {
  userName: string;
};

export function TaskCreationIntro({ userName }: TaskCreationIntroProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>
        {taskCreationCopy.greeting} {userName}
      </Text>
      <Text style={styles.supportCopy}>{taskCreationCopy.supportCopy}</Text>
      <Text style={styles.screenTitle}>{taskCreationCopy.screenTitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
    gap: 16,
  },
  greeting: {
    fontFamily: taskCreationFonts.semibold,
    fontSize: 26,
    color: taskCreationPalette.primary,
  },
  supportCopy: {
    fontFamily: taskCreationFonts.regular,
    fontSize: 18,
    color: taskCreationPalette.secondary,
  },
  screenTitle: {
    paddingTop: 10,
    fontFamily: taskCreationFonts.bold,
    fontSize: 30,
    color: taskCreationPalette.primary,
    textAlign: "center",
  },
});
