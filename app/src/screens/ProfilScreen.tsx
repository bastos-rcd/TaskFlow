import { Pressable, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";
import { COLORS } from "@/styles/colors";

export default function ProfilScreen() {
  const { session, logout } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Mon profil</Text>
      <Text style={styles.info}>Nom : {session?.user.name}</Text>
      <Text style={styles.info}>Email : {session?.user.email}</Text>

      <Pressable onPress={logout} style={styles.button}>
        <Text style={styles.buttonText}>Se déconnecter</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
    gap: 15,
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
  },
  info: {
    color: COLORS.text,
    fontSize: 16,
  },
  button: {
    alignItems: "center",
    backgroundColor: "red",
    borderRadius: 10,
    marginTop: 10,
    padding: 10,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});
