import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "@/styles/colors";

export default function ProfilScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Mon profil</Text>
      <Text>Nom : Bastien RECORD</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
    gap: 10,
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
  },
});
