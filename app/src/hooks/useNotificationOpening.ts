import * as Notifications from "expo-notifications";
import { useEffect } from "react";

import { navigationRef } from "@/navigation/navigationRef";

export function useNotificationOpening(navigationReady: boolean) {
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!navigationReady || !response) return;

    const { taskId, title } = response.notification.request.content.data as {
      taskId?: number;
      title?: string;
    };
    if (typeof taskId !== "number") return;

    navigationRef.navigate("Tâches", {
      screen: "Detail",
      params: { id: taskId, title: title ?? "" },
    });
  }, [navigationReady, response]);
}
