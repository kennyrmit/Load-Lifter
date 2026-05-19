import { taskCreationCopy } from "@/constants/taskCreation/taskCreationCopy";
import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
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
    fontFamily: fonts.semibold,
    fontSize: 26,
    color: palette.primary,
  },
  supportCopy: {
    fontFamily: fonts.regular,
    fontSize: 18,
    color: palette.secondary,
  },
  screenTitle: {
    paddingTop: 10,
    fontFamily: fonts.bold,
    fontSize: 30,
    color: palette.primary,
    textAlign: "center",
  },
});
