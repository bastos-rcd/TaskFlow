import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import TaskCard from "@/components/TaskCard";
import { useTasks } from "@/context/TasksContext";
import type { AccueilStackParamList } from "@/navigation/types";
import { COLORS } from "@/styles/colors";

type Props = NativeStackScreenProps<AccueilStackParamList, "Accueil">;

export default function HomeScreen({ navigation }: Props) {
  const { tasks, toggleTask, deleteTask } = useTasks();

  const handleDelete = (id: string) => {
    Alert.alert(
      "Supprimer la tâche",
      "Êtes-vous sûr de vouloir supprimer cette tâche ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => deleteTask(id),
        },
      ],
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

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TaskCard
            task={{
              ...item,
              onPress: () =>
                navigation.navigate("Detail", {
                  id: item.id,
                  title: item.title,
                }),
              onState: toggleTask,
              onDelete: handleDelete,
            }}
          />
        )}
        ListEmptyComponent={<Text>Aucune tâche</Text>}
      />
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
});
