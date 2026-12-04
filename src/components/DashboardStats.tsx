import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, Layers } from 'lucide-react';

interface DashboardStatsProps {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completionPercentage: number;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  totalTasks,
  completedTasks,
  pendingTasks,
  inProgressTasks,
  overdueTasks,
  completionPercentage,
}) => {
  const stats = [
    {
      label: 'Total Tasks',
      value: totalTasks,
      detail: `${inProgressTasks} in progress`,
      icon: <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
      valueClass: 'text-slate-900 dark:text-slate-100',
    },
    {
      label: 'Completed',
      value: completedTasks,
      detail: 'Finished tasks',
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />,
      valueClass: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Pending',
      value: pendingTasks,
      detail: 'Not started yet',
      icon: <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />,
      valueClass: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Overdue',
      value: overdueTasks,
      detail: overdueTasks === 1 ? 'Needs attention' : 'Past due date',
      icon: <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />,
      valueClass: overdueTasks > 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-100',
    },
  ];

  return (
    <section aria-label="Task statistics" className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                {stat.label}
              </span>
              {stat.icon}
            </div>
            <div className={`mt-3 font-mono text-3xl font-semibold tabular-nums ${stat.valueClass}`}>
              {stat.value}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {stat.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Completion Progress Bar */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Task Completion Progress
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {completedTasks} of {totalTasks} {totalTasks === 1 ? 'task' : 'tasks'} completed
            </p>
          </div>
          <span className="font-mono text-2xl font-semibold tabular-nums text-blue-600 dark:text-blue-400">
            {completionPercentage}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={completionPercentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Task completion percentage"
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
        >
          <div
            className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-300 ease-out"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>
    </section>
  );
};
