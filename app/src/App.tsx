import { NavigationContainer } from "@react-navigation/native";
import { useState } from "react";

import { useNotificationOpening } from "@/hooks/useNotificationOpening";
import AppNavigator from "@/navigation/AppNavigator";
import { navigationRef } from "@/navigation/navigationRef";

export default function App() {
  const [navigationReady, setNavigationReady] = useState(false);
  useNotificationOpening(navigationReady);

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => setNavigationReady(true)}
    >
      <AppNavigator />
    </NavigationContainer>
  );
}
