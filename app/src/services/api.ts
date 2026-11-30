import axios from "axios";

// Adresse IP locale du PC (pas localhost : sur le téléphone, ce serait le téléphone lui-même)
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000/api";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  finished: boolean;
  created_at: string;
  category: string;
  color: string;
}

export interface NewTask {
  title: string;
  description?: string;
  category: string;
}

export type TaskChanges = Partial<
  Pick<Task, "title" | "description" | "finished">
>;

const api = axios.create({ baseURL: API_URL, timeout: 5000 });

export const getTasks = () => api.get<Task[]>("/tasks").then((res) => res.data);

export const getTask = (id: number) =>
  api.get<Task>(`/tasks/${id}`).then((res) => res.data);

export const createTask = (task: NewTask) =>
  api.post<Task>("/tasks", task).then((res) => res.data);

export const updateTask = (id: number, changes: TaskChanges) =>
  api.put<Task>(`/tasks/${id}`, changes).then((res) => res.data);

export const deleteTask = (id: number) => api.delete(`/tasks/${id}`);
