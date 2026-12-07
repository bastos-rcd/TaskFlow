import * as Location from "expo-location";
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

import DateTimeField from "@/components/DateTimeField";
import type { AccueilStackParamList } from "@/navigation/types";
import { createTask, type Task } from "@/services/api";
import {
  requestNotificationPermission,
  scheduleReminder,
} from "@/services/notifications";
import { requestLocationPermission } from "@/services/permissions";
import { COLORS } from "@/styles/colors";

type Props = NativeStackScreenProps<AccueilStackParamList, "Ajouter">;

interface Place {
  latitude: number;
  longitude: number;
  address: string;
}

function formatAddress(
  place: Location.LocationGeocodedAddress | undefined,
  latitude: number,
  longitude: number,
): string {
  const parts = [
    place?.streetNumber,
    place?.street,
    place?.postalCode,
    place?.city,
  ].filter(Boolean);

  return parts.length > 0
    ? parts.join(" ")
    : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
}

export default function AddScreen({ navigation }: Props) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [place, setPlace] = useState<Place | null>(null);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);

  const isInvalid = !name.trim() || !category.trim();

  const handleUseLocation = async () => {
    if (!(await requestLocationPermission())) {
      Alert.alert(
        "Localisation refusée",
        "Vous pouvez ajouter la tâche sans lieu, ou autoriser la localisation dans les réglages.",
      );
      return;
    }

    setLocating(true);
    try {
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = coords;
      const [found] = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      setPlace({
        latitude,
        longitude,
        address: formatAddress(found, latitude, longitude),
      });
    } catch {
      Alert.alert("Erreur", "Impossible de récupérer votre position.");
    } finally {
      setLocating(false);
    }
  };

  const setReminder = async (task: Task) => {
    try {
      if (!(await requestNotificationPermission())) {
        Alert.alert(
          "Notifications refusées",
          "La tâche est créée sans rappel.",
        );
        return;
      }
      if (!(await scheduleReminder(task))) {
        Alert.alert("Pas de rappel", "L'échéance est dans moins d'une heure.");
      }
    } catch {
      Alert.alert("Rappel", "Impossible de programmer le rappel.");
    }
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const task = await createTask({
        title: name.trim(),
        category: category.trim(),
        due_date: dueDate?.toISOString(),
        ...place,
      });

      if (dueDate) await setReminder(task);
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
        disabled={locating}
        onPress={handleUseLocation}
        style={styles.secondaryButton}
      >
        {locating ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>📍 Lieu actuel</Text>
        )}
      </Pressable>
      {place && <Text style={styles.place}>📍 {place.address}</Text>}

      <DateTimeField value={dueDate} onChange={setDueDate} />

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
  secondaryButton: {
    alignItems: "center",
    backgroundColor: COLORS.muted,
    borderRadius: 10,
    padding: 10,
    width: "100%",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  place: {
    color: COLORS.text,
    textAlign: "center",
  },
  disabled: {
    opacity: 0.5,
  },
});
