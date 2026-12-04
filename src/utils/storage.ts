import { Task, ThemeMode } from '../types/task';
import { getOffsetDateString } from './dateUtils';

const TASKS_STORAGE_KEY = 'smart_task_manager_tasks_v1';
const CATEGORIES_STORAGE_KEY = 'smart_task_manager_categories_v1';
const THEME_STORAGE_KEY = 'smart_task_manager_theme_v1';

export const DEFAULT_CATEGORIES: string[] = ['College', 'Personal', 'Projects'];

export function createSampleTasks(): Task[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'sample-task-1',
      title: 'Submit Data Structures Lab Report',
      description: 'Complete binary search tree complexity analysis and upload PDF to the university portal.',
      category: 'College',
      priority: 'High',
      status: 'Pending',
      dueDate: getOffsetDateString(-1),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-task-2',
      title: 'Build REST API Authentication Module',
      description: 'Implement JWT middleware and unit tests for the semester software engineering group project.',
      category: 'Projects',
      priority: 'High',
      status: 'In Progress',
      dueDate: getOffsetDateString(0),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-task-3',
      title: 'Review Linear Algebra Lecture Notes',
      description: 'Practice eigenvalues and eigenvectors problem sets from Chapter 5 before Friday quiz.',
      category: 'College',
      priority: 'Medium',
      status: 'In Progress',
      dueDate: getOffsetDateString(2),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-task-4',
      title: 'Update Resume & GitHub README',
      description: 'Add screenshots, setup instructions, and live demo link for internship applications.',
      category: 'Projects',
      priority: 'Medium',
      status: 'Completed',
      dueDate: getOffsetDateString(-2),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-task-5',
      title: 'Weekly Dorm Grocery & Desk Reset',
      description: 'Restock notebooks, printer paper, coffee, and organize study desk for the week ahead.',
      category: 'Personal',
      priority: 'Low',
      status: 'Pending',
      dueDate: getOffsetDateString(4),
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function loadTasksFromStorage(): { tasks: Task[]; error: string | null } {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (raw === null) {
      const initialTasks = createSampleTasks();
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(initialTasks));
      return { tasks: initialTasks, error: null };
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { tasks: [], error: 'Saved task data had an invalid format and was reset.' };
    }
    return { tasks: parsed as Task[], error: null };
  } catch {
    return {
      tasks: createSampleTasks(),
      error: 'Unable to access browser LocalStorage. Changes may not persist across refreshes.',
    };
  }
}

export function saveTasksToStorage(tasks: Task[]): { ok: boolean; error: string | null } {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Failed to save tasks to LocalStorage. Check browser storage permissions or quota.',
    };
  }
}

export function loadCategoriesFromStorage(): string[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_CATEGORIES;
    }
    // Ensure default categories always exist at least if array was corrupted
    return Array.from(new Set(parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)));
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveCategoriesToStorage(categories: string[]): { ok: boolean; error: string | null } {
  try {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Failed to save categories to LocalStorage.',
    };
  }
}

export function loadThemeFromStorage(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage error
  }
  return 'light';
}

export function saveThemeToStorage(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage error
  }
}
