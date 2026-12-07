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

type Props = NativeStackScreenProps<AuthStackParamList, "Inscription">;

const MIN_PASSWORD_LENGTH = 8;

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const isInvalid =
    !name.trim() || !email.trim() || password.length < MIN_PASSWORD_LENGTH;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (error) {
      Alert.alert(
        "Inscription impossible",
        getErrorMessage(error, "Impossible de créer le compte. Réessayez."),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Inscription</Text>

      <TextInput
        placeholder="Nom"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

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
        placeholder="Mot de passe (8 caractères minimum)"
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
          <Text style={styles.buttonText}>Créer mon compte</Text>
        )}
      </Pressable>

      <Pressable onPress={() => navigation.goBack()}>
        <Text style={styles.link}>Déjà un compte ? Se connecter</Text>
      </Pressable>
    </SafeAreaView>
  );
}
