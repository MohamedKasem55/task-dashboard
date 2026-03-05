# TaskFlow - Task Management Dashboard

A modern, production-ready Task Management Dashboard built with Angular 19, demonstrating enterprise-level development practices.

---

## Project Overview

TaskFlow is a full-featured task management application that allows teams to create, track, and manage tasks through an intuitive dashboard interface. It showcases modern Angular patterns including Standalone Components, Signals, OnPush change detection, lazy loading, and reactive forms.

---

## Architecture Decisions

### Component Architecture
- **Smart/Presentational pattern**: Smart components (e.g., `TaskListComponent`, `DashboardComponent`) own state and inject services; presentational components (e.g., `TaskCardComponent`, `StatsCardComponent`) receive data via `input()` and emit events via `output()`.
- **Standalone Components**: All components use `standalone: true` — no NgModules.
- **OnPush Change Detection**: Applied to every component, minimizing unnecessary re-renders.

### State Management
- **Angular Signals**: Reactive state is managed entirely with `signal()`, `computed()`, and `effect()` — no NgRx needed for this scope.
- `TaskService` holds `_tasks`, `_filters`, `_loading`, and `_activities` signals.
- `filteredTasks` and `tasksByStatus` are derived `computed()` signals that update automatically.

### API Layer
- Static JSON assets in `src/assets/data/` serve as the mock backend.
- **HTTP Interceptors** (functional):
  - `cacheInterceptor` — caches GET responses for 5 minutes using `CacheService`.
  - `errorInterceptor` — handles HTTP errors globally with retry logic and snackbar notifications.

### Routing
- Lazy-loaded feature routes using `loadChildren` / `loadComponent`.
- Wildcard route redirects to dashboard.

---

## Project Structure

```
src/app/
├── core/
│   ├── interceptors/         # cache + error interceptors
│   ├── models/               # TypeScript interfaces
│   └── services/             # TaskService, StatisticsService, CacheService, NotificationService
├── features/
│   ├── dashboard/            # Dashboard page + stats/analytics/activity components
│   └── tasks/                # Task list page + card/form/filters components
└── shared/
    └── components/           # ConfirmDialog, LoadingSkeleton
```

---

## Setup & Installation

### Prerequisites
- Node.js 18+ / 22+
- npm 9+

### Steps

```bash
git clone <repo-url>
cd task-dashboard
npm install
```

### Refresh Mock Data (optional)
```bash
node ../senior-frontend-test/data-fetching/generate-data.js
cp ../senior-frontend-test/data-fetching/tasks.json src/assets/data/
cp ../senior-frontend-test/data-fetching/statistics.json src/assets/data/
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm start` | Development server at `http://localhost:4200` |
| `npm run build` | Production build |
| `npm test` | Unit tests (Karma + Jasmine) |
| `npm run test:ci` | Headless tests with coverage |
| `npm run lint` | ESLint check |
| `npm run lint:fix` | ESLint auto-fix |
| `npm run format` | Prettier format |
| `npm run format:check` | Prettier check |

---

## Features

### Core
- Create / Edit / Delete tasks via modal dialog
- Real-time search with 300ms debounce
- Filter by status, priority, and assignee
- Tab-based views: All / To Do / In Progress / Done
- Overdue task detection and visual indicators
- CSV export

### Dashboard
- Statistics cards with trend indicators
- Task analytics charts (doughnut by status, bar by priority) using Chart.js
- Real-time activity feed for task actions

---

## Testing Strategy

- **Unit tests** for services (`TaskService`, `StatisticsService`, `CacheService`) covering signals, HTTP interactions, filtering, and CRUD operations.
- **Component tests** for `TaskCardComponent` and `TaskFormComponent` covering rendering, form validation, and output events.
- `HttpTestingController` used for service tests to mock HTTP without a real backend.
- Custom validator `futureDateValidator` is independently tested.

Run coverage report:
```bash
npm run test:ci
```

---

## Performance Optimizations

| Technique | Applied |
|---|---|
| OnPush Change Detection | All components |
| Lazy Loading | Dashboard and Tasks feature routes |
| Signals | State management (auto-tracking, no manual subscription) |
| HTTP Caching | GET responses cached for 5 min via interceptor |
| TrackBy / `track` | All `@for` loops use `track` |
| Async animations | `provideAnimationsAsync()` |
| Debounced search | 300ms debounce on search input |

---

## Code Quality

- **ESLint** with `@angular-eslint` + `typescript-eslint` rules
- **Prettier** for consistent formatting
- **Husky** pre-commit hook running `lint-staged` (ESLint + Prettier on staged files)
- Conventional commit messages recommended

---

## Known Limitations & Future Improvements

- Mock data is loaded from static JSON; a real backend (NestJS / Express + PostgreSQL) would replace this.
- Drag & drop kanban board not yet implemented (would use `@angular/cdk/drag-drop`).
- No authentication layer — would add Angular Auth Guards + JWT interceptor.
- i18n not implemented — Angular's built-in `@angular/localize` would be used.
- CI/CD pipeline (GitHub Actions) would run `test:ci` + `build` on every PR.
