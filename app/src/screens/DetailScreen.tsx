import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { AccueilStackParamList } from "@/navigation/types";
import {
  getPhotoUri,
  getTask,
  updateTask,
  uploadPhoto,
  type Task,
} from "@/services/api";
import { compressPhoto } from "@/services/images";
import { cancelReminder } from "@/services/notifications";
import {
  requestCameraPermission,
  requestLocationPermission,
} from "@/services/permissions";
import { COLORS } from "@/styles/colors";
import { distanceKm, formatDistance } from "@/utils/distance";

type Props = NativeStackScreenProps<AccueilStackParamList, "Detail">;

export default function DetailScreen({ navigation, route }: Props) {
  const { id, title } = route.params;
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);

  const latitude = task?.latitude;
  const longitude = task?.longitude;

  useEffect(() => {
    getTask(id)
      .then(setTask)
      .catch(() => setError("Impossible de charger la tâche."))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (latitude == null || longitude == null) return;

    (async () => {
      if (!(await requestLocationPermission())) return;
      try {
        const { coords } = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setDistance(distanceKm(coords, { latitude, longitude }));
      } catch {}
    })();
  }, [latitude, longitude]);

  const handleToggle = async () => {
    if (!task) return;
    try {
      const updated = await updateTask(task.id, { finished: !task.finished });
      if (updated.finished) await cancelReminder(task.id);
      setTask(updated);
    } catch {
      Alert.alert("Erreur", "Impossible de modifier la tâche.");
    }
  };

  const handlePhoto = async (source: "camera" | "library") => {
    if (!task) return;

    if (source === "camera" && !(await requestCameraPermission())) {
      Alert.alert(
        "Caméra refusée",
        "Autorisez la caméra dans les réglages, ou choisissez une photo dans la galerie.",
      );
      return;
    }

    try {
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        quality: 0.7,
      };
      const result =
        source === "camera"
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled) return;

      setUploading(true);
      const asset = result.assets[0];
      const uri = await compressPhoto(asset.uri, asset.width);
      setTask(await uploadPhoto(task.id, uri));
    } catch {
      Alert.alert("Erreur", "Impossible d'envoyer la photo.");
    } finally {
      setUploading(false);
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
        {task.due_date ? (
          <Text style={styles.info}>
            Échéance : {new Date(task.due_date).toLocaleString("fr-FR")}
          </Text>
        ) : null}
        {task.address ? (
          <Text style={styles.info}>📍 {task.address}</Text>
        ) : null}
        {distance != null ? (
          <Text style={styles.info}>Distance : {formatDistance(distance)}</Text>
        ) : null}

        {task.photo_url ? (
          <Image
            source={{ uri: getPhotoUri(task.photo_url) }}
            style={styles.photo}
            contentFit="cover"
          />
        ) : null}

        {uploading ? (
          <ActivityIndicator color={COLORS.primary} />
        ) : (
          <View style={styles.row}>
            <Pressable
              onPress={() => handlePhoto("camera")}
              style={[styles.button, styles.flex]}
            >
              <Text style={styles.buttonText}>📷 Prendre</Text>
            </Pressable>
            <Pressable
              onPress={() => handlePhoto("library")}
              style={[styles.button, styles.flex]}
            >
              <Text style={styles.buttonText}>🖼️ Galerie</Text>
            </Pressable>
          </View>
        )}

        <Pressable onPress={handleToggle} style={styles.button}>
          <Text style={styles.buttonText}>
            {task.finished ? "Marquer comme à faire" : "Marquer comme terminée"}
          </Text>
        </Pressable>
      </>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{title}</Text>
        {renderContent()}

        <Pressable
          onPress={() => navigation.goBack()}
          style={[styles.button, styles.back]}
        >
          <Text style={styles.buttonText}>Retour</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  container: {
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
  photo: {
    borderRadius: 10,
    height: 220,
    width: "100%",
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  flex: {
    flex: 1,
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
