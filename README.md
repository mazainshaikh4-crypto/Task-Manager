# Smart Task Manager

A modern, responsive productivity dashboard built with React, TypeScript, and Tailwind CSS to help college students organize daily tasks, manage deadlines, track progress, and improve time management.

## Features

- **Dashboard Overview**: Live counters for Total, Completed, Pending, and Overdue tasks, plus an overall Task Completion Percentage progress bar.
- **Full CRUD Operations**:
  - **Create**: Add tasks with title, description, category, priority level (`High`, `Medium`, `Low`), status (`Pending`, `In Progress`, `Completed`), and due date.
  - **Read**: Clean rounded task cards displaying task details, relative deadlines, and overdue warnings.
  - **Update**: Edit any task detail, change status inline, or mark tasks completed in one click.
  - **Delete**: Remove tasks safely via a confirmation dialog.
- **Search, Filter & Sort**: Search by title, filter by status, priority, or category, and sort by due date (earliest or latest).
- **Custom Categories**: Includes `College`, `Personal`, and `Projects` by default, with support for adding and removing custom categories.
- **Light & Dark Mode**: Persistent theme toggle with full surface and contrast support.
- **LocalStorage Persistence**: Automatically saves and restores tasks, categories, and theme preference across page refreshes.

## Project Structure

```
src/
├── components/
│   ├── CategoriesView.tsx
│   ├── CategoryModal.tsx
│   ├── DashboardStats.tsx
│   ├── DeleteConfirmModal.tsx
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── TaskCard.tsx
│   ├── TaskFilters.tsx
│   ├── TaskModal.tsx
│   └── ToastContainer.tsx
├── types/
│   └── task.ts
├── utils/
│   ├── dateUtils.ts
│   └── storage.ts
├── App.tsx
├── index.css
└── main.tsx
```

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```
