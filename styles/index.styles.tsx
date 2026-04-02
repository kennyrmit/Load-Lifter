import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: 80,
    paddingBottom: 40,
  },
  maxlogo: {
    justifyContent: "center",
    alignItems: "center",
    gap: 12 ,
  },
  cornerlogo: {
    flexDirection: "row",
    alignItems: "center",
  },
  miniLogo: {
    width: 80,
    height: 80,
  },
  header: {
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 1,
  },
  logo: {
    width: 250,
    height: 250,
    flexShrink: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  subtitle: {
    fontWeight: "bold",
  },
  buttonContainer: {
    gap: 10,
  },
  button: {
    backgroundColor: "#5AB9A8",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    width: 200,
    alignItems: "center",
  },
  footer: {
    alignItems: "center",
    gap: 4,
    paddingTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: "gray",
  },
  spacerLarge: {
    height: 150,
    flexShrink: 1,
  },
  spacerLarge2: {
    height: 350,
    flexShrink: 1,
  },
  spacerSmall: {
    height: 100,
    flexShrink: 1,
  },
});
