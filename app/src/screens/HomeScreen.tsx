import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import TaskCard from "@/components/TaskCard";
import type { AccueilStackParamList } from "@/navigation/types";
import { deleteTask, getTasks, updateTask, type Task } from "@/services/api";
import { COLORS } from "@/styles/colors";

type Props = NativeStackScreenProps<AccueilStackParamList, "Accueil">;

export default function HomeScreen({ navigation }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    try {
      setTasks(await getTasks());
      setError(null);
    } catch {
      setError(
        "Impossible de charger les tâches. Vérifiez que l'API est démarrée.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [loadTasks]),
  );

  const handleRetry = () => {
    setLoading(true);
    loadTasks();
  };

  const handleToggle = async (task: Task) => {
    try {
      await updateTask(task.id, { finished: !task.finished });
      await loadTasks();
    } catch {
      Alert.alert("Erreur", "Impossible de modifier la tâche.");
    }
  };

  const handleDelete = (task: Task) => {
    Alert.alert(
      "Supprimer la tâche",
      "Êtes-vous sûr de vouloir supprimer cette tâche ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteTask(task.id);
              await loadTasks();
            } catch {
              Alert.alert("Erreur", "Impossible de supprimer la tâche.");
            }
          },
        },
      ],
    );
  };

  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator size="large" color={COLORS.primary} />;
    }

    if (error) {
      return (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={handleRetry} style={styles.retry}>
            <Text style={styles.retryText}>Réessayer</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <FlatList
        data={tasks}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TaskCard
            title={item.title}
            category={item.category}
            finished={item.finished}
            onPress={() =>
              navigation.navigate("Detail", { id: item.id, title: item.title })
            }
            onToggle={() => handleToggle(item)}
            onDelete={() => handleDelete(item)}
          />
        )}
        ListEmptyComponent={<Text>Aucune tâche</Text>}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>TaskFlow</Text>
        <Text style={styles.subtitle}>Vos tâches du moment</Text>
      </View>

      <Pressable
        onPress={() => navigation.navigate("Ajouter")}
        style={styles.add}
      >
        <Text style={styles.addText}>Ajouter une tâche</Text>
      </Pressable>

      {renderContent()}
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
  header: {
    gap: 10,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 20,
    fontWeight: "300",
  },
  add: {
    alignItems: "center",
    backgroundColor: COLORS.muted,
    borderRadius: 10,
    padding: 10,
    width: "100%",
  },
  addText: {
    color: "white",
    fontWeight: "bold",
  },
  list: {
    gap: 10,
  },
  errorBox: {
    alignItems: "center",
    gap: 10,
  },
  errorText: {
    color: "red",
    textAlign: "center",
  },
  retry: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  retryText: {
    color: "white",
    fontWeight: "bold",
  },
});
