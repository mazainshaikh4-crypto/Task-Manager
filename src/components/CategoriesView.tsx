import React from 'react';
import { FolderKanban, Plus, Trash2, ArrowRight } from 'lucide-react';
import { Task } from '../types/task';
import { DEFAULT_CATEGORIES } from '../utils/storage';

interface CategoriesViewProps {
  categories: string[];
  tasks: Task[];
  onOpenCategoryTasks: (category: string) => void;
  onOpenNewCategory: () => void;
  onDeleteCategory: (category: string) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  tasks,
  onOpenCategoryTasks,
  onOpenNewCategory,
  onDeleteCategory,
}) => {
  return (
    <section aria-label="Task categories" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Categories
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Organize coursework, personal routines, and semester projects by category.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewCategory}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((category) => {
          const categoryTasks = tasks.filter((t) => t.category === category);
          const completed = categoryTasks.filter((t) => t.status === 'Completed').length;
          const total = categoryTasks.length;
          const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
          const isDefault = DEFAULT_CATEGORIES.includes(category);

          return (
            <div
              key={category}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                      <FolderKanban className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {category}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isDefault ? 'Default category' : 'Custom category'}
                      </p>
                    </div>
                  </div>

                  {!isDefault && (
                    <button
                      type="button"
                      onClick={() => onDeleteCategory(category)}
                      aria-label={`Remove category ${category}`}
                      title="Remove custom category"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/50 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                      {completed} / {total} completed
                    </span>
                    <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenCategoryTasks(category)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
              >
                <span>View tasks</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
