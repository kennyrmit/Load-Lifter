import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { StyleSheet, Text, View } from "react-native";

type IntroProps = {
  title: string;
  intro: string;
};

export function Intro({ title, intro }: IntroProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.intro}>{intro}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 24,
    color: palette.primary,
    textAlign: "center",
  },
  intro: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: palette.secondary,
  },
});
