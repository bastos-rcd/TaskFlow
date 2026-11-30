import { createNativeStackNavigator } from "@react-navigation/native-stack";

import type { AccueilStackParamList } from "@/navigation/types";
import AddScreen from "@/screens/AddScreen";
import DetailScreen from "@/screens/DetailScreen";
import HomeScreen from "@/screens/HomeScreen";

const Stack = createNativeStackNavigator<AccueilStackParamList>();

export default function AccueilStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Accueil"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Ajouter"
        component={AddScreen}
        options={{ title: "Nouvelle tâche" }}
      />
      <Stack.Screen
        name="Detail"
        component={DetailScreen}
        options={{ title: "Détail" }}
      />
    </Stack.Navigator>
  );
}
