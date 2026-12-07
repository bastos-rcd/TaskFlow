import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { House, User } from "lucide-react-native";

import AccueilStack from "@/navigation/AccueilStack";
import type { RootTabParamList } from "@/navigation/types";
import ProfilScreen from "@/screens/ProfilScreen";
import { COLORS } from "@/styles/colors";

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
      }}
    >
      <Tab.Screen
        name="Tâches"
        component={AccueilStack}
        options={{
          tabBarIcon: ({ color, size }) => <House color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Profil"
        component={ProfilScreen}
        options={{
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}
