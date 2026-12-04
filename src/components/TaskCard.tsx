import React from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  Calendar,
  Pencil,
  Trash2,
  Flag,
} from 'lucide-react';
import { Task, TaskStatus } from '../types/task';
import {
  formatDisplayDate,
  getRelativeDeadlineLabel,
  isTaskOverdue,
} from '../utils/dateUtils';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (task: Task) => void;
  onChangeStatus: (task: Task, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleComplete,
  onChangeStatus,
  onEdit,
  onDelete,
}) => {
  const overdue = isTaskOverdue(task);
  const isCompleted = task.status === 'Completed';

  const getPriorityStyle = () => {
    switch (task.priority) {
      case 'High':
        return 'text-red-600 dark:text-red-400';
      case 'Medium':
        return 'text-amber-600 dark:text-amber-400';
      case 'Low':
        return 'text-slate-500 dark:text-slate-400';
    }
  };

  const getStatusDisplay = () => {
    if (isCompleted) {
      return {
        icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />,
        textClass: 'text-emerald-700 dark:text-emerald-400',
        label: 'Completed',
      };
    }
    if (task.status === 'In Progress') {
      return {
        icon: <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />,
        textClass: 'text-blue-700 dark:text-blue-400',
        label: 'In Progress',
      };
    }
    return {
      icon: <Circle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />,
      textClass: 'text-amber-700 dark:text-amber-400',
      label: 'Pending',
    };
  };

  const statusInfo = getStatusDisplay();

  return (
    <article
      className={`rounded-xl bg-white dark:bg-slate-900 border transition-colors p-5 flex flex-col justify-between gap-4 ${
        overdue
          ? 'border-red-300 dark:border-red-900/70'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      <div className="space-y-3">
        {/* Top Row: Quick complete button + Title + Edit/Delete */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onToggleComplete(task)}
              aria-label={
                isCompleted ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`
              }
              title={isCompleted ? 'Reopen task' : 'Mark as completed'}
              className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:text-blue-600 dark:text-slate-500 dark:hover:text-blue-400 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {isCompleted ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Circle className="h-5 w-5" />
              )}
            </button>

            <div className="min-w-0">
              <h3
                className={`font-display text-base font-semibold leading-snug break-words ${
                  isCompleted
                    ? 'line-through text-slate-400 dark:text-slate-500'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {task.title}
              </h3>

              {/* Unboxed typographic metadata row */}
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {task.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className={`inline-flex items-center gap-1 font-medium ${getPriorityStyle()}`}>
                  <Flag className="h-3 w-3 shrink-0" />
                  <span>{task.priority} Priority</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className={`inline-flex items-center gap-1 font-medium ${statusInfo.textClass}`}>
                  {statusInfo.icon}
                  <span>{statusInfo.label}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Edit task ${task.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label={`Delete task ${task.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <p
            className={`text-sm leading-relaxed pl-9 break-words ${
              isCompleted
                ? 'text-slate-400 dark:text-slate-500'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {task.description}
          </p>
        )}
      </div>

      {/* Footer Row: Due Date + Overdue Alert + Quick Status Selector */}
      <div className="pt-3 pl-9 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 font-mono tabular-nums ${
              overdue
                ? 'text-red-600 dark:text-red-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {overdue ? (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Calendar className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{formatDisplayDate(task.dueDate)}</span>
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span
            className={
              overdue
                ? 'text-red-600 dark:text-red-400 font-medium'
                : 'text-slate-500 dark:text-slate-400'
            }
          >
            {overdue ? `Overdue (${getRelativeDeadlineLabel(task)})` : getRelativeDeadlineLabel(task)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor={`status-${task.id}`} className="sr-only">
            Change status for {task.title}
          </label>
          <select
            id={`status-${task.id}`}
            value={task.status}
            onChange={(e) => onChangeStatus(task, e.target.value as TaskStatus)}
            className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>
    </article>
  );
};
