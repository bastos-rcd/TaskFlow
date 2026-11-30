import { Pressable, StyleSheet, Text, View } from "react-native";
import { Circle, CircleCheck, CircleX } from "lucide-react-native";

import { COLORS } from "@/styles/colors";

interface Props {
  title: string;
  category: string;
  finished: boolean;
  onPress: () => void;
  onToggle: () => void;
  onDelete: () => void;
}

export default function TaskCard({
  title,
  category,
  finished,
  onPress,
  onToggle,
  onDelete,
}: Props) {
  return (
    <View style={styles.container}>
      <Pressable onPress={onPress} style={styles.info}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.category}>{category}</Text>
      </Pressable>

      <View style={styles.actions}>
        <Pressable onPress={onToggle} style={styles.statusContainer}>
          {finished ? (
            <CircleCheck color="green" size={14} />
          ) : (
            <Circle color="grey" size={14} />
          )}
          <Text style={[styles.status, { color: finished ? "green" : "grey" }]}>
            {finished ? "Terminé" : "À faire"}
          </Text>
        </Pressable>

        <Pressable onPress={onDelete}>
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
