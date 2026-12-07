import type { NavigatorScreenParams } from "@react-navigation/native";

export type AccueilStackParamList = {
  Accueil: undefined;
  Ajouter: undefined;
  Detail: { id: number; title: string };
};

export type RootTabParamList = {
  Tâches: NavigatorScreenParams<AccueilStackParamList>;
  Profil: undefined;
};
