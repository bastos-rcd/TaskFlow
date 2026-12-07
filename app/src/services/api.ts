import axios from "axios";
import { getToken, type Session } from "@/services/authStorage";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000/api";

const SERVER_URL = API_URL.replace(/\/api\/?$/, "");
export const WS_URL = SERVER_URL.replace(/^http/, "ws");
export const getPhotoUri = (photoUrl: string) => `${SERVER_URL}${photoUrl}`;

export interface Task {
  id: number;
  title: string;
  description: string | null;
  finished: boolean;
  due_date: string | null;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  photo_url: string | null;
  created_at: string;
  category: string;
  color: string;
}

export interface NewTask {
  title: string;
  description?: string;
  category: string;
  due_date?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
}

export type TaskChanges = Partial<
  Pick<Task, "title" | "description" | "finished">
>;

const api = axios.create({ baseURL: API_URL, timeout: 5000 });

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  onUnauthorized = handler;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.headers.Authorization
    ) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

export const getTasks = () => api.get<Task[]>("/tasks").then((res) => res.data);

export const getTask = (id: number) =>
  api.get<Task>(`/tasks/${id}`).then((res) => res.data);

export const createTask = (task: NewTask) =>
  api.post<Task>("/tasks", task).then((res) => res.data);

export const updateTask = (id: number, changes: TaskChanges) =>
  api.put<Task>(`/tasks/${id}`, changes).then((res) => res.data);

export const deleteTask = (id: number) => api.delete(`/tasks/${id}`);

export const uploadPhoto = (id: number, uri: string) => {
  const data = new FormData();
  data.append("photo", {
    uri,
    name: "photo.jpg",
    type: "image/jpeg",
  } as unknown as Blob);

  return api
    .post<Task>(`/tasks/${id}/photo`, data, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 15000,
    })
    .then((res) => res.data);
};

export const registerUser = (name: string, email: string, password: string) =>
  api
    .post<Session>("/register", { name, email, password })
    .then((res) => res.data);

export const loginUser = (email: string, password: string) =>
  api.post<Session>("/login", { email, password }).then((res) => res.data);
