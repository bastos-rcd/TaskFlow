import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/styles/colors";

interface Props {
  value: Date | null;
  onChange: (date: Date | null) => void;
}

export default function DateTimeField({ value, onChange }: Props) {
  const openAndroidPicker = () => {
    DateTimePickerAndroid.open({
      value: value ?? new Date(),
      mode: "date",
      onChange: (event, date) => {
        if (event.type !== "set" || !date) return;
        DateTimePickerAndroid.open({
          value: date,
          mode: "time",
          is24Hour: true,
          onChange: (timeEvent, time) => {
            if (timeEvent.type === "set" && time) onChange(time);
          },
        });
      },
    });
  };

  const clearButton = value && (
    <Pressable onPress={() => onChange(null)}>
      <Text style={styles.clear}>Effacer</Text>
    </Pressable>
  );

  if (Platform.OS === "ios" && value) {
    return (
      <View style={styles.row}>
        <DateTimePicker
          value={value}
          mode="datetime"
          onChange={(_, date) => date && onChange(date)}
        />
        {clearButton}
      </View>
    );
  }

  const label = value
    ? `⏰ ${value.toLocaleString("fr-FR")}`
    : "⏰ Ajouter une échéance";

  return (
    <View style={styles.row}>
      <Pressable
        onPress={
          Platform.OS === "ios" ? () => onChange(new Date()) : openAndroidPicker
        }
        style={styles.button}
      >
        <Text style={styles.buttonText}>{label}</Text>
      </Pressable>
      {clearButton}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  button: {
    backgroundColor: COLORS.muted,
    borderRadius: 10,
    flex: 1,
    padding: 10,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  clear: {
    color: "red",
    fontWeight: "bold",
  },
});
