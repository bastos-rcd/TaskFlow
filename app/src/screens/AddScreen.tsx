import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { useTasks } from "@/context/TasksContext";
import type { AccueilStackParamList } from "@/navigation/types";
import { COLORS } from "@/styles/colors";

type Props = NativeStackScreenProps<AccueilStackParamList, "Ajouter">;

export default function AddScreen({ navigation }: Props) {
  const { addTask } = useTasks();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");

  const isInvalid = !name.trim() || !category.trim();

  const handleSubmit = () => {
    addTask(name.trim(), category.trim());
    navigation.goBack();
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
        disabled={isInvalid}
        onPress={handleSubmit}
        style={[styles.button, isInvalid && styles.disabled]}
      >
        <Text style={styles.buttonText}>Ajouter la tâche</Text>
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
