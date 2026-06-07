import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: 80,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 160,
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
  primaryButton: {
    backgroundColor: "#5AB9A8",
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 8,
    width: 200,
    alignItems: "center",
    marginTop: 20,
  },
  primaryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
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
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  inputLabel: {
    width: 100,
    fontSize: 14,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "white",
  },
  inputCompact: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "white",
    width: 180,
    color: "#1A2A42",
  },
  formContainer: {
    width: "85%",
  },
  errorText: {
    color: "red",
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
  },
  buttonWrapper: {
    alignItems: "center",
  },
});

export default function IndexStyles() { return null; }