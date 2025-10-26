export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface TaskCategory {
  id: string;
  name: string;
  color: string;
  description?: string;
  isDefault?: boolean;
}

export interface TimeEntry {
  id: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  duration?: number; // in milliseconds
  note?: string;
  jiraTaskId?: string;
  jiraTaskTitle?: string;
  categoryId?: string; // Nouvelle propriété pour la catégorie
  status: "active" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

export interface JiraTask {
  id: string;
  key: string;
  summary: string;
  description?: string;
  status: string;
  assignee?: string;
  projectKey: string;
  categoryId?: string; // Catégorie optionnelle pour les tâches Jira
}

export interface TimeSession {
  id: string;
  entries: TimeEntry[];
  totalDuration: number;
  date: string;
  userId: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token?: string;
}

export interface TimeTrackingState {
  currentEntry: TimeEntry | null;
  recentEntries: TimeEntry[];
  todayTotal: number;
  weekTotal: number;
  isTracking: boolean;
}

export interface ExportFilter {
  startDate: Date;
  endDate: Date;
  userId?: string;
  jiraTaskId?: string;
  format: "csv" | "excel";
}
