import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { useAuth } from "@/context/AuthContext";
import type { AuthStackParamList } from "@/navigation/types";

import { getErrorMessage } from "@/utils/errors";
import { formStyles as styles } from "@/style/form";

type Props = NativeStackScreenProps<AuthStackParamList, "Connexion">;

export default function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const isInvalid = !email.trim() || !password;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (error) {
      Alert.alert(
        "Connexion impossible",
        getErrorMessage(error, "Impossible de se connecter. Réessayez."),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Connexion</Text>

      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
      />

      <TextInput
        placeholder="Mot de passe"
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        autoCapitalize="none"
        secureTextEntry
      />

      <Pressable
        disabled={isInvalid || loading}
        onPress={handleSubmit}
        style={[styles.button, (isInvalid || loading) && styles.disabled]}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Se connecter</Text>
        )}
      </Pressable>

      <Pressable onPress={() => navigation.navigate("Inscription")}>
        <Text style={styles.link}>Pas de compte ? S'inscrire</Text>
      </Pressable>
    </SafeAreaView>
  );
}
