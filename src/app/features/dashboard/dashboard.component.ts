import { ChangeDetectionStrategy, Component, computed, OnInit, signal } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { StatisticsService } from '../../core/services/statistics.service';
import { TaskService } from '../../core/services/task.service';
import { LoadingSkeletonComponent } from '../../shared/components/loading-skeleton/loading-skeleton.component';
import { StatsCardComponent } from './components/stats-card/stats-card.component';
import { TaskCardComponent } from '../tasks/components/task-card/task-card.component';
import { TaskFormComponent } from '../tasks/components/task-form/task-form.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { Task, TaskPriority } from '../../core/models/task.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    StatsCardComponent,
    TaskCardComponent,
    LoadingSkeletonComponent,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  readonly selectedTab = signal(0);
  readonly prioritySorted = signal(true);

  private readonly priorityWeight: Record<TaskPriority, number> = { high: 1, medium: 2, low: 3 };

  private sortByPriority(tasks: Task[]): Task[] {
    return [...tasks].sort((a, b) => {
      const wa = a.isOverdue ? 0 : this.priorityWeight[a.priority];
      const wb = b.isOverdue ? 0 : this.priorityWeight[b.priority];
      return wa - wb;
    });
  }

  readonly sortedTasksByStatus = computed(() => {
    const { todo, in_progress, done } = this.taskService.tasksByStatus();
    if (!this.prioritySorted()) return { todo, in_progress, done };
    return {
      todo: this.sortByPriority(todo),
      in_progress: this.sortByPriority(in_progress),
      done: this.sortByPriority(done),
    };
  });

  constructor(
    readonly statsService: StatisticsService,
    readonly taskService: TaskService,
    private readonly dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.statsService.loadStatistics();
    this.taskService.loadTasks();
  }

  openForm(task: Task | null): void {
    this.dialog.open(TaskFormComponent, {
      data: task,
      width: '560px',
      maxWidth: '95vw',
    });
  }

  confirmDelete(taskId: string): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Task',
        message: 'Are you sure you want to delete this task? This action cannot be undone.',
        confirmLabel: 'Delete',
      },
    });
    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) this.taskService.deleteTask(taskId);
    });
  }
}
