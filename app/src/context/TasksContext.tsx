import { createContext, ReactNode, useContext, useState } from "react";

export interface Task {
  id: string;
  title: string;
  category: string;
  status: boolean;
}

interface TasksContextValue {
  tasks: Task[];
  addTask: (title: string, category: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
}

const INITIAL_TASKS: Task[] = [
  {
    id: "1",
    title: "Nettoyer la Porsche 911 GT3 RS",
    category: "Ménage",
    status: true,
  },
  {
    id: "2",
    title: "Préparer le simulateur",
    category: "Travail",
    status: false,
  },
  { id: "3", title: "Nürburgring GP GT", category: "Course", status: false },
  { id: "4", title: "Podium", category: "Course", status: false },
  { id: "5", title: "Laver le linge", category: "Ménage", status: true },
];

const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);

  const addTask = (title: string, category: string) =>
    setTasks((prev) => [
      ...prev,
      { id: Date.now().toString(), title, category, status: false },
    ]);

  const toggleTask = (id: string) =>
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, status: !task.status } : task,
      ),
    );

  const deleteTask = (id: string) =>
    setTasks((prev) => prev.filter((task) => task.id !== id));

  return (
    <TasksContext.Provider value={{ tasks, addTask, toggleTask, deleteTask }}>
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TasksContext);
  if (!context)
    throw new Error("useTasks doit être utilisé dans un TasksProvider");
  return context;
}
