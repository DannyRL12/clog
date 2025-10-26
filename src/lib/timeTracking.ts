import { TimeEntry, TimeSession, JiraTask } from "@/types";

export function formatDuration(
  milliseconds: number,
  showSeconds: boolean = false,
): string {
  if (!milliseconds || milliseconds < 0) return "0s";

  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  // TOUJOURS afficher en heures, jamais en jours
  if (hours > 0) {
    if (showSeconds) {
      return `${hours}h ${minutes.toString().padStart(2, "0")}min ${seconds.toString().padStart(2, "0")}s`;
    }
    return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
  }

  if (minutes > 0) {
    if (showSeconds) {
      return `${minutes}min ${seconds.toString().padStart(2, "0")}s`;
    }
    return `${minutes}min`;
  }

  return `${seconds}s`;
}
export const formatTime = (date: Date): string => {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
};

export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};

export const getTodayTotal = (entries: TimeEntry[]): number => {
  const today = new Date().toDateString();
  return entries
    .filter(
      (entry) =>
        new Date(entry.startTime).toDateString() === today &&
        entry.status === "completed",
    )
    .reduce((total, entry) => total + (entry.duration || 0), 0);
};

export const getWeekTotal = (entries: TimeEntry[]): number => {
  const now = new Date();
  const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
  weekStart.setHours(0, 0, 0, 0);

  return entries
    .filter(
      (entry) =>
        new Date(entry.startTime) >= weekStart && entry.status === "completed",
    )
    .reduce((total, entry) => total + (entry.duration || 0), 0);
};

export const getMonthTotal = (entries: TimeEntry[]): number => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  monthStart.setHours(0, 0, 0, 0);

  return entries
    .filter(
      (entry) =>
        new Date(entry.startTime) >= monthStart && entry.status === "completed",
    )
    .reduce((total, entry) => total + (entry.duration || 0), 0);
};

export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

// Mock data for development
export const mockUser = {
  id: "user-1",
  email: "developer@company.com",
  name: "Alex Développeur",
  avatar: undefined,
};

export const mockJiraTasks: JiraTask[] = [
  {
    id: "task-1",
    key: "DEV-123",
    summary: "Implémenter l'interface de time tracking",
    description: "Créer une interface moderne pour le suivi du temps",
    status: "In Progress",
    assignee: "Alex Développeur",
    projectKey: "DEV",
  },
  {
    id: "task-2",
    key: "DEV-124",
    summary: "Intégration API Jira",
    description: "Connecter l'application avec l'API Jira",
    status: "To Do",
    assignee: "Alex Développeur",
    projectKey: "DEV",
  },
  {
    id: "task-3",
    key: "DESIGN-45",
    summary: "Révision du design system",
    description: "Mettre à jour les couleurs et composants",
    status: "Review",
    assignee: "Alex Développeur",
    projectKey: "DESIGN",
  },
];

export const mockEntries: TimeEntry[] = [
  {
    id: "entry-1",
    userId: "user-1",
    startTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    endTime: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    duration: 60 * 60 * 1000, // 1 hour in milliseconds
    note: "Développement de l'interface principale",
    jiraTaskId: "task-1",
    jiraTaskTitle: "DEV-123 - Implémenter l'interface de time tracking",
    categoryId: "dev",
    status: "completed",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
  },
  {
    id: "entry-2",
    userId: "user-1",
    startTime: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    endTime: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
    duration: 15 * 60 * 1000, // 15 minutes in milliseconds
    note: "Correction de bugs",
    categoryId: "testing",
    status: "completed",
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
    updatedAt: new Date(Date.now() - 15 * 60 * 1000),
  },
  {
    id: "entry-3",
    userId: "user-1",
    startTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
    endTime: new Date(Date.now() - 24 * 60 * 60 * 1000 + 2.5 * 60 * 60 * 1000), // 2.5 hours
    duration: 2.5 * 60 * 60 * 1000, // 2.5 hours in milliseconds
    note: "Réunion équipe et planification sprint",
    categoryId: "meeting",
    status: "completed",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    updatedAt: new Date(
      Date.now() - 24 * 60 * 60 * 1000 + 2.5 * 60 * 60 * 1000,
    ),
  },
  {
    id: "entry-4",
    userId: "user-1",
    startTime: new Date(Date.now() - 48 * 60 * 60 * 1000), // 2 days ago
    endTime: new Date(Date.now() - 48 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000), // 3 hours
    duration: 3 * 60 * 60 * 1000, // 3 hours in milliseconds
    note: "Rédaction documentation technique",
    jiraTaskId: "task-2",
    jiraTaskTitle: "DESIGN-67 - Documenter l'architecture",
    categoryId: "documentation",
    status: "completed",
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
  },
];
