import { NavigationContainer } from "@react-navigation/native";
import { useState } from "react";

import ErrorBoundary from "@/components/ErrorBoundary";
import { AuthProvider } from "@/context/AuthContext";
import RootNavigator from "@/navigation/RootNavigator";
import { navigationRef } from "@/navigation/navigationRef";

export default function App() {
  const [navigationReady, setNavigationReady] = useState(false);

  return (
    <AuthProvider>
      <ErrorBoundary>
        <NavigationContainer
          ref={navigationRef}
          onReady={() => setNavigationReady(true)}
        >
          <RootNavigator navigationReady={navigationReady} />
        </NavigationContainer>
      </ErrorBoundary>
    </AuthProvider>
  );
}
