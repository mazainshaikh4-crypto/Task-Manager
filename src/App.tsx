import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, CheckCircle2, FolderOpen } from 'lucide-react';
import {
  NavView,
  SortOrder,
  Task,
  TaskFormData,
  TaskPriority,
  TaskStatus,
  ThemeMode,
  ToastMessage,
} from './types/task';
import {
  createSampleTasks,
  DEFAULT_CATEGORIES,
  loadCategoriesFromStorage,
  loadTasksFromStorage,
  loadThemeFromStorage,
  saveCategoriesToStorage,
  saveTasksToStorage,
  saveThemeToStorage,
} from './utils/storage';
import { isTaskOverdue } from './utils/dateUtils';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardStats } from './components/DashboardStats';
import { TaskFilters } from './components/TaskFilters';
import { TaskCard } from './components/TaskCard';
import { TaskModal } from './components/TaskModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { CategoryModal } from './components/CategoryModal';
import { CategoriesView } from './components/CategoriesView';
import { ToastContainer } from './components/ToastContainer';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const { tasks: loaded } = loadTasksFromStorage();
    return loaded;
  });

  const [categories, setCategories] = useState<string[]>(() => loadCategoriesFromStorage());
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemeFromStorage());

  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Filters & sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | TaskStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<SortOrder>('dueDateAsc');

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Sync theme with document root and LocalStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemeToStorage(theme);
  }, [theme]);

  // Surface initial storage warning if LocalStorage was unreadable
  useEffect(() => {
    const { error } = loadTasksFromStorage();
    if (error) {
      showToast('error', error);
    }
  }, [showToast]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Persist tasks helper
  const persistTasks = useCallback(
    (nextTasks: Task[], successMessage?: string) => {
      setTasks(nextTasks);
      const result = saveTasksToStorage(nextTasks);
      if (!result.ok && result.error) {
        showToast('error', result.error);
        return false;
      }
      if (successMessage) {
        showToast('success', successMessage);
      }
      return true;
    },
    [showToast]
  );

  // Create or Update Task
  const handleSaveTask = (formData: TaskFormData) => {
    const now = new Date().toISOString();

    if (editingTask) {
      const updatedTasks = tasks.map((task) =>
        task.id === editingTask.id
          ? {
              ...task,
              title: formData.title,
              description: formData.description,
              category: formData.category,
              priority: formData.priority,
              status: formData.status,
              dueDate: formData.dueDate,
              updatedAt: now,
            }
          : task
      );
      persistTasks(updatedTasks, 'Task updated successfully.');
    } else {
      const newTask: Task = {
        id: generateId('task'),
        title: formData.title,
        description: formData.description,
        category: formData.category,
        priority: formData.priority,
        status: formData.status,
        dueDate: formData.dueDate,
        createdAt: now,
        updatedAt: now,
      };
      persistTasks([newTask, ...tasks], 'Task created successfully.');
    }

    setIsTaskModalOpen(false);
    setEditingTask(null);
  };

  // Toggle Completed
  const handleToggleComplete = (task: Task) => {
    const nextStatus: TaskStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    const now = new Date().toISOString();
    const updatedTasks = tasks.map((item) =>
      item.id === task.id ? { ...item, status: nextStatus, updatedAt: now } : item
    );
    persistTasks(
      updatedTasks,
      nextStatus === 'Completed' ? 'Task marked as completed.' : 'Task reopened as pending.'
    );
  };

  // Direct Status Update
  const handleChangeStatus = (task: Task, nextStatus: TaskStatus) => {
    if (task.status === nextStatus) return;
    const now = new Date().toISOString();
    const updatedTasks = tasks.map((item) =>
      item.id === task.id ? { ...item, status: nextStatus, updatedAt: now } : item
    );
    persistTasks(updatedTasks, `Status updated to ${nextStatus}.`);
  };

  // Delete Task (with confirmation modal)
  const handleConfirmDelete = (task: Task) => {
    const remaining = tasks.filter((item) => item.id !== task.id);
    persistTasks(remaining, 'Task deleted successfully.');
    setTaskToDelete(null);
  };

  // Category Management
  const handleAddCategory = (rawName: string): boolean => {
    const trimmed = rawName.trim();
    if (!trimmed) return false;
    const exists = categories.some((c) => c.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      showToast('error', `Category "${trimmed}" already exists.`);
      return false;
    }
    const nextCategories = [...categories, trimmed];
    setCategories(nextCategories);
    const result = saveCategoriesToStorage(nextCategories);
    if (!result.ok && result.error) {
      showToast('error', result.error);
      return false;
    }
    showToast('success', `Category "${trimmed}" added.`);
    return true;
  };

  const handleDeleteCategory = (category: string) => {
    if (DEFAULT_CATEGORIES.includes(category)) {
      showToast('error', 'Default categories cannot be removed.');
      return;
    }
    const nextCategories = categories.filter((c) => c !== category);
    setCategories(nextCategories);
    saveCategoriesToStorage(nextCategories);

    // Reassign tasks using deleted custom category to 'College'
    const hasAffectedTasks = tasks.some((t) => t.category === category);
    if (hasAffectedTasks) {
      const now = new Date().toISOString();
      const updatedTasks = tasks.map((t) =>
        t.category === category ? { ...t, category: 'College', updatedAt: now } : t
      );
      persistTasks(updatedTasks);
    }

    if (categoryFilter === category) {
      setCategoryFilter('All');
    }
    showToast('success', `Category "${category}" removed.`);
  };

  const handleLoadSampleTasks = () => {
    const samples = createSampleTasks();
    persistTasks(samples, 'Sample college tasks loaded.');
  };

  // Statistics
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const overdue = tasks.filter((t) => isTaskOverdue(t)).length;
    const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, pending, inProgress, overdue, completionPercentage };
  }, [tasks]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of categories) {
      counts[cat] = 0;
    }
    for (const task of tasks) {
      counts[task.category] = (counts[task.category] || 0) + 1;
    }
    return counts;
  }, [tasks, categories]);

  // Filtered and Sorted Task List
  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (activeView === 'overdue' && !isTaskOverdue(task)) {
          return false;
        }
        if (query && !task.title.toLowerCase().includes(query)) {
          return false;
        }
        if (statusFilter !== 'All' && task.status !== statusFilter) {
          return false;
        }
        if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
          return false;
        }
        if (categoryFilter !== 'All' && task.category !== categoryFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'dueDateAsc') {
          return a.dueDate.localeCompare(b.dueDate);
        }
        return b.dueDate.localeCompare(a.dueDate);
      });
  }, [tasks, activeView, searchQuery, statusFilter, priorityFilter, categoryFilter, sortOrder]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    categoryFilter !== 'All';

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setCategoryFilter('All');
  };

  const openCreateTaskModal = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const renderTaskSection = () => {
    if (tasks.length === 0) {
      return (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
            <FolderOpen className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            No tasks saved yet
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Start organizing your coursework, assignments, and daily goals by adding your first task.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={openCreateTaskModal}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Create First Task</span>
            </button>
            <button
              type="button"
              onClick={handleLoadSampleTasks}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <span>Load Sample Tasks</span>
            </button>
          </div>
        </div>
      );
    }

    if (activeView === 'overdue' && stats.overdue === 0) {
      return (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            All caught up
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            You have zero overdue tasks right now. Keep up the steady momentum.
          </p>
        </div>
      );
    }

    if (filteredTasks.length === 0) {
      return (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No matching tasks found
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Try adjusting your search query or clearing your active status, priority, or category filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <span>Clear Filters</span>
          </button>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggleComplete={handleToggleComplete}
            onChangeStatus={handleChangeStatus}
            onEdit={openEditTaskModal}
            onDelete={(target) => setTaskToDelete(target)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={(view) => {
          setActiveView(view);
          if (view === 'overdue') {
            setStatusFilter('All');
          }
        }}
        selectedCategory={categoryFilter}
        onSelectCategory={(cat) => setCategoryFilter(cat)}
        categories={categories}
        categoryCounts={categoryCounts}
        overdueCount={stats.overdue}
        totalCount={stats.total}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenNewCategory={() => setIsCategoryModalOpen(true)}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeView={activeView}
          selectedCategory={categoryFilter}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenNewTask={openCreateTaskModal}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          {activeView === 'categories' ? (
            <CategoriesView
              categories={categories}
              tasks={tasks}
              onOpenCategoryTasks={(category) => {
                setCategoryFilter(category);
                setActiveView('tasks');
              }}
              onOpenNewCategory={() => setIsCategoryModalOpen(true)}
              onDeleteCategory={handleDeleteCategory}
            />
          ) : (
            <>
              {/* Page Title Section */}
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
                    {activeView === 'dashboard' && 'Student Productivity Dashboard'}
                    {activeView === 'tasks' &&
                      (categoryFilter !== 'All' ? `${categoryFilter} Tasks` : 'All Tasks')}
                    {activeView === 'overdue' && 'Overdue Deadlines'}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {activeView === 'dashboard' &&
                      'Track assignments, balance daily deadlines, and monitor semester progress.'}
                    {activeView === 'tasks' &&
                      'Search, filter, sort, and update all of your saved tasks in one workspace.'}
                    {activeView === 'overdue' &&
                      'Tasks past their scheduled due date that still need completion.'}
                  </p>
                </div>

                {activeView !== 'overdue' && stats.overdue > 0 && activeView === 'dashboard' && (
                  <button
                    type="button"
                    onClick={() => setActiveView('overdue')}
                    className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span className="font-mono tabular-nums font-semibold">{stats.overdue}</span>
                    <span>{stats.overdue === 1 ? 'Overdue Task' : 'Overdue Tasks'}</span>
                  </button>
                )}
              </div>

              {/* Dashboard Metrics */}
              {activeView === 'dashboard' && (
                <DashboardStats
                  totalTasks={stats.total}
                  completedTasks={stats.completed}
                  pendingTasks={stats.pending}
                  inProgressTasks={stats.inProgress}
                  overdueTasks={stats.overdue}
                  completionPercentage={stats.completionPercentage}
                />
              )}

              {/* Task Controls & List */}
              <section aria-label="Task list workspace" className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {activeView === 'overdue' ? 'Overdue Task Queue' : 'Tasks'}
                    <span className="ml-2 font-mono text-sm font-normal tabular-nums text-slate-500 dark:text-slate-400">
                      ({filteredTasks.length})
                    </span>
                  </h2>
                </div>

                <TaskFilters
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                  priorityFilter={priorityFilter}
                  onPriorityFilterChange={setPriorityFilter}
                  categoryFilter={categoryFilter}
                  onCategoryFilterChange={setCategoryFilter}
                  categories={categories}
                  sortOrder={sortOrder}
                  onSortOrderChange={setSortOrder}
                  onResetFilters={handleResetFilters}
                  hasActiveFilters={hasActiveFilters}
                />

                {renderTaskSection()}
              </section>
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        editingTask={editingTask}
        categories={categories}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        onAddCategory={handleAddCategory}
        onValidationError={(msg) => showToast('error', msg)}
      />

      <DeleteConfirmModal
        task={taskToDelete}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onAddCategory={handleAddCategory}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
