import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { AccueilStackParamList } from "@/navigation/types";
import { getTask, updateTask, type Task } from "@/services/api";
import { COLORS } from "@/styles/colors";

type Props = NativeStackScreenProps<AccueilStackParamList, "Detail">;

export default function DetailScreen({ navigation, route }: Props) {
  const { id, title } = route.params;
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTask(id)
      .then(setTask)
      .catch(() => setError("Impossible de charger la tâche."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleToggle = async () => {
    if (!task) return;
    try {
      setTask(await updateTask(task.id, { finished: !task.finished }));
    } catch {
      Alert.alert("Erreur", "Impossible de modifier la tâche.");
    }
  };

  const renderContent = () => {
    if (loading)
      return <ActivityIndicator size="large" color={COLORS.primary} />;
    if (error || !task) return <Text style={styles.error}>{error}</Text>;

    return (
      <>
        <Text style={styles.info}>Catégorie : {task.category}</Text>
        <Text style={styles.info}>
          Statut : {task.finished ? "Terminée" : "À faire"}
        </Text>
        {task.description ? (
          <Text style={styles.info}>{task.description}</Text>
        ) : null}

        <Pressable onPress={handleToggle} style={styles.button}>
          <Text style={styles.buttonText}>
            {task.finished ? "Marquer comme à faire" : "Marquer comme terminée"}
          </Text>
        </Pressable>
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {renderContent()}

      <Pressable
        onPress={() => navigation.goBack()}
        style={[styles.button, styles.back]}
      >
        <Text style={styles.buttonText}>Retour</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    flex: 1,
    gap: 20,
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
  error: {
    color: "red",
  },
  button: {
    alignItems: "center",
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    padding: 10,
  },
  back: {
    backgroundColor: COLORS.muted,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});
