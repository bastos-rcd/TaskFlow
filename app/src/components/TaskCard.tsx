import { Pressable, StyleSheet, Text, View } from "react-native";
import { Circle, CircleCheck, CircleX } from "lucide-react-native";

import { COLORS } from "@/styles/colors";

interface Props {
  id: string;
  title: string;
  category: string;
  status: boolean;
  onPress: () => void;
  onState: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({ task }: { task: Props }) {
  return (
    <View style={styles.container}>
      <Pressable onPress={task.onPress} style={styles.info}>
        <Text style={styles.title}>{task.title}</Text>
        <Text style={styles.category}>{task.category}</Text>
      </Pressable>

      <View style={styles.actions}>
        <Pressable
          onPress={() => task.onState(task.id)}
          style={styles.statusContainer}
        >
          {task.status ? (
            <CircleCheck color="green" size={14} />
          ) : (
            <Circle color="grey" size={14} />
          )}
          <Text
            style={[styles.status, { color: task.status ? "green" : "grey" }]}
          >
            {task.status ? "Terminé" : "À faire"}
          </Text>
        </Pressable>

        <Pressable onPress={() => task.onDelete(task.id)}>
          <CircleX color="red" size={18} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    borderRadius: 10,
    gap: 10,
    padding: 15,
    width: "100%",
  },
  info: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    width: "75%",
  },
  category: {
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "bold",
    padding: 4,
    textAlign: "center",
  },
  actions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
  },
  statusContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
  },
  status: {
    fontSize: 14,
    fontWeight: "bold",
  },
});
