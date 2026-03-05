import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, of } from 'rxjs';
import { Activity, ActivityAction } from '../models/activity.model';
import { Task, TaskFilters, TasksResponse } from '../models/task.model';
import { CacheService } from './cache.service';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly cache = inject(CacheService);
  private readonly notification = inject(NotificationService);

  private readonly _tasks = signal<Task[]>([]);
  private readonly _loading = signal(false);
  private readonly _filters = signal<TaskFilters>({ search: '', status: '', priority: '', assigneeId: '' });
  private readonly _activities = signal<Activity[]>([]);

  readonly tasks = this._tasks.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly filters = this._filters.asReadonly();
  readonly activities = this._activities.asReadonly();

  readonly filteredTasks = computed(() => {
    const { search, status, priority, assigneeId } = this._filters();
    return this._tasks().filter((task) => {
      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.description.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = !status || task.status === status;
      const matchesPriority = !priority || task.priority === priority;
      const matchesAssignee = !assigneeId || task.assignee.id === assigneeId;
      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
    });
  });

  readonly tasksByStatus = computed(() => {
    const tasks = this._tasks();
    return {
      todo: tasks.filter((t) => t.status === 'todo'),
      in_progress: tasks.filter((t) => t.status === 'in_progress'),
      done: tasks.filter((t) => t.status === 'done'),
    };
  });

  readonly assignees = computed(() => {
    const map = new Map<string, { id: string; name: string; avatar: string; email: string }>();
    this._tasks().forEach((t) => map.set(t.assignee.id, t.assignee));
    return Array.from(map.values());
  });

  loadTasks(): void {
    this._loading.set(true);
    this.http
      .get<TasksResponse>('/assets/data/tasks.json')
      .pipe(
        map((res) =>
          res.tasks.map((t) => ({
            ...t,
            isOverdue: t.isOverdue ?? (new Date(t.dueDate) < new Date() && t.status !== 'done'),
          })),
        ),
        catchError(() => {
          this.notification.error('Failed to load tasks');
          return of([]);
        }),
      )
      .subscribe((tasks) => {
        this._tasks.set(tasks);
        this._loading.set(false);
      });
  }

  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): void {
    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isOverdue: new Date(task.dueDate) < new Date() && task.status !== 'done',
    };
    this._tasks.update((tasks) => [newTask, ...tasks]);
    this.addActivity(newTask, 'created');
    this.notification.success('Task created successfully');
  }

  updateTask(id: string, changes: Partial<Task>): void {
    this._tasks.update((tasks) =>
      tasks.map((t) => {
        if (t.id !== id) return t;
        const updated = { ...t, ...changes, updatedAt: new Date().toISOString() };
        updated.isOverdue = new Date(updated.dueDate) < new Date() && updated.status !== 'done';
        if (changes.status === 'done' && !updated.completedAt) {
          updated.completedAt = new Date().toISOString();
        }
        return updated;
      }),
    );
    const task = this._tasks().find((t) => t.id === id);
    if (task) this.addActivity(task, changes.status ? 'status_changed' : 'updated');
    this.notification.success('Task updated successfully');
  }

  deleteTask(id: string): void {
    const task = this._tasks().find((t) => t.id === id);
    if (task) this.addActivity(task, 'deleted');
    this._tasks.update((tasks) => tasks.filter((t) => t.id !== id));
    this.notification.success('Task deleted successfully');
  }

  updateFilters(partial: Partial<TaskFilters>): void {
    this._filters.update((f) => ({ ...f, ...partial }));
  }

  resetFilters(): void {
    this._filters.set({ search: '', status: '', priority: '', assigneeId: '' });
  }

  exportToCSV(): void {
    const headers = ['Title', 'Status', 'Priority', 'Due Date', 'Assignee', 'Tags'];
    const rows = this.filteredTasks().map((t) => [
      `"${t.title}"`,
      t.status,
      t.priority,
      t.dueDate,
      t.assignee.name,
      t.tags.join(';'),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tasks.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  private addActivity(task: Task, action: ActivityAction): void {
    const activity: Activity = {
      id: `act-${Date.now()}`,
      taskId: task.id,
      taskTitle: task.title,
      action,
      performedBy: 'Current User',
      timestamp: new Date(),
    };
    this._activities.update((a) => [activity, ...a].slice(0, 20));
  }
}
