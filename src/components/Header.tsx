import React from 'react';
import { Menu, Plus, Sun, Moon } from 'lucide-react';
import { NavView, ThemeMode } from '../types/task';

interface HeaderProps {
  activeView: NavView;
  selectedCategory: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenNewTask: () => void;
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  selectedCategory,
  theme,
  onToggleTheme,
  onOpenNewTask,
  onOpenMobileMenu,
}) => {
  const getBreadcrumb = () => {
    switch (activeView) {
      case 'dashboard':
        return 'Workspace / Overview';
      case 'tasks':
        return selectedCategory !== 'All'
          ? `Workspace / Tasks / ${selectedCategory}`
          : 'Workspace / All Tasks';
      case 'overdue':
        return 'Workspace / Overdue Deadlines';
      case 'categories':
        return 'Workspace / Categories';
      default:
        return 'Workspace';
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-3.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300 truncate">
            {getBreadcrumb()}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-slate-600" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenNewTask}
          className="flex items-center gap-2 h-10 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
};
