export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export type DefaultCategory = 'College' | 'Personal' | 'Projects';

export type SortOrder = 'dueDateAsc' | 'dueDateDesc';

export type NavView = 'dashboard' | 'tasks' | 'overdue' | 'categories';

export type ThemeMode = 'light' | 'dark';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // YYYY-MM-DD
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface TaskFormData {
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error';
  message: string;
}
