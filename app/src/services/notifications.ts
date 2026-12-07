import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import type { Task } from "@/services/api";

const CHANNEL_ID = "rappels";
const REMINDERS_KEY = "reminders";
const REMINDER_DELAY_MS = 60 * 60 * 1000;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

type Reminders = Record<string, string>;

async function loadReminders(): Promise<Reminders> {
  const raw = await AsyncStorage.getItem(REMINDERS_KEY);
  return raw ? JSON.parse(raw) : {};
}

async function saveReminders(reminders: Reminders) {
  await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Rappels",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function scheduleReminder(
  task: Pick<Task, "id" | "title" | "due_date">,
): Promise<string | null> {
  if (!task.due_date) return null;

  const reminderDate = new Date(
    new Date(task.due_date).getTime() - REMINDER_DELAY_MS,
  );
  if (reminderDate <= new Date()) return null;

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: `⏰ Rappel : ${task.title}`,
      body: "Échéance dans 1 heure",
      data: { taskId: task.id, title: task.title },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
      channelId: CHANNEL_ID,
    },
  });

  const reminders = await loadReminders();
  reminders[task.id] = notificationId;
  await saveReminders(reminders);
  return notificationId;
}

export async function cancelReminder(taskId: number) {
  const reminders = await loadReminders();
  const notificationId = reminders[taskId];
  if (!notificationId) return;

  await Notifications.cancelScheduledNotificationAsync(notificationId);
  delete reminders[taskId];
  await saveReminders(reminders);
}

export async function cancelAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await AsyncStorage.removeItem(REMINDERS_KEY);
}
