import axios from "axios";

export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    if (error.response?.data?.error) return error.response.data.error;
    if (!error.response) {
      return "Serveur injoignable. Vérifiez votre connexion et que l'API est démarrée.";
    }
  }
  return fallback;
}
