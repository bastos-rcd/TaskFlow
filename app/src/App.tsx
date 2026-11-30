import { NavigationContainer } from "@react-navigation/native";

import { TasksProvider } from "@/context/TasksContext";
import AppNavigator from "@/navigation/AppNavigator";

export default function App() {
  return (
    <NavigationContainer>
      <TasksProvider>
        <AppNavigator />
      </TasksProvider>
    </NavigationContainer>
  );
}
