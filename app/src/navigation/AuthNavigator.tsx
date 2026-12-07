import { createNativeStackNavigator } from "@react-navigation/native-stack";

import type { AuthStackParamList } from "@/navigation/types";
import LoginScreen from "@/screens/LoginScreen";
import RegisterScreen from "@/screens/RegisterScreen";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Connexion" component={LoginScreen} />
      <Stack.Screen name="Inscription" component={RegisterScreen} />
    </Stack.Navigator>
  );
}
