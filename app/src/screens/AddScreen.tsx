import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { AccueilStackParamList } from "@/navigation/types";
import { createTask } from "@/services/api";
import { COLORS } from "@/styles/colors";

type Props = NativeStackScreenProps<AccueilStackParamList, "Ajouter">;

export default function AddScreen({ navigation }: Props) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [saving, setSaving] = useState(false);

  const isInvalid = !name.trim() || !category.trim();

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await createTask({ title: name.trim(), category: category.trim() });
      navigation.goBack();
    } catch {
      Alert.alert("Erreur", "Impossible d'ajouter la tâche. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TextInput
        placeholder="Nom de la tâche"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

      <TextInput
        placeholder="Catégorie"
        style={styles.input}
        value={category}
        onChangeText={setCategory}
      />

      <Pressable
        disabled={isInvalid || saving}
        onPress={handleSubmit}
        style={[styles.button, (isInvalid || saving) && styles.disabled]}
      >
        {saving ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Ajouter la tâche</Text>
        )}
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: COLORS.background,
    flex: 1,
    gap: 20,
    justifyContent: "center",
    padding: 20,
  },
  input: {
    borderColor: COLORS.primary,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    width: "100%",
  },
  button: {
    alignItems: "center",
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    padding: 10,
    width: "100%",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  disabled: {
    opacity: 0.5,
  },
});
