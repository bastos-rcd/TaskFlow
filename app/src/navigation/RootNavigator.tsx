import { ActivityIndicator, StyleSheet, View } from "react-native";

import { useAuth } from "@/context/AuthContext";
import { useNotificationOpening } from "@/hooks/useNotificationOpening";
import AppNavigator from "@/navigation/AppNavigator";
import AuthNavigator from "@/navigation/AuthNavigator";
import { COLORS } from "@/styles/colors";

export default function RootNavigator({
  navigationReady,
}: {
  navigationReady: boolean;
}) {
  const { session, loading } = useAuth();

  useNotificationOpening(navigationReady && session !== null);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return session ? <AppNavigator /> : <AuthNavigator />;
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    backgroundColor: COLORS.background,
    flex: 1,
    justifyContent: "center",
  },
});
