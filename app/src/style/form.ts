import { StyleSheet } from "react-native";

import { COLORS } from "@/styles/colors";

export const formStyles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
    gap: 20,
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
  },
  input: {
    backgroundColor: "white",
    borderColor: COLORS.primary,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
  },
  button: {
    alignItems: "center",
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    padding: 10,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  disabled: {
    opacity: 0.5,
  },
  link: {
    color: COLORS.primary,
    fontWeight: "bold",
    textAlign: "center",
  },
});
