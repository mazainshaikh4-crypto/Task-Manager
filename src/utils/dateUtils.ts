import { Task } from '../types/task';

/**
 * Returns local calendar date formatted as YYYY-MM-DD.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a YYYY-MM-DD string offset by `offsetDays` from today.
 */
export function getOffsetDateString(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return getLocalDateString(date);
}

/**
 * Parses a YYYY-MM-DD string into a local Date object at midnight.
 */
export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) {
    return new Date();
  }
  return new Date(year, month - 1, day);
}

/**
 * Checks whether an uncompleted task has a due date strictly before today.
 */
export function isTaskOverdue(task: Pick<Task, 'dueDate' | 'status'>): boolean {
  if (task.status === 'Completed' || !task.dueDate) {
    return false;
  }
  return task.dueDate < getLocalDateString();
}

/**
 * Checks whether a task is due today.
 */
export function isDueToday(dueDate: string): boolean {
  if (!dueDate) return false;
  return dueDate === getLocalDateString();
}

/**
 * Formats YYYY-MM-DD for display (e.g., "Dec 06, 2026").
 */
export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return 'No due date';
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

/**
 * Returns a concise human-readable relative deadline label.
 */
export function getRelativeDeadlineLabel(task: Pick<Task, 'dueDate' | 'status'>): string {
  if (!task.dueDate) return 'No due date';
  if (task.status === 'Completed') return formatDisplayDate(task.dueDate);

  const today = parseLocalDate(getLocalDateString());
  const due = parseLocalDate(task.dueDate);
  const diffMs = due.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < -1) return `${Math.abs(diffDays)} days overdue`;
  if (diffDays === -1) return '1 day overdue';
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays <= 7) return `In ${diffDays} days`;
  return formatDisplayDate(task.dueDate);
}
