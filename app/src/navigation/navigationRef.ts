import { createNavigationContainerRef } from "@react-navigation/native";

import type { RootTabParamList } from "@/navigation/types";

export const navigationRef = createNavigationContainerRef<RootTabParamList>();
