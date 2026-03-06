import { ChangeDetectionStrategy, Component, computed, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Task } from '../../../../core/models/task.model';
import { TaskService } from '../../../../core/services/task.service';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSkeletonComponent } from '../../../../shared/components/loading-skeleton/loading-skeleton.component';
import { TaskCardComponent } from '../task-card/task-card.component';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [TaskCardComponent, LoadingSkeletonComponent, MatButtonModule, MatIconModule, MatTooltipModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.scss',
})
export class TaskListComponent implements OnInit {
  constructor(
    readonly taskService: TaskService,
    private readonly dialog: MatDialog,
  ) {}

  readonly sortedTasks = computed(() =>
    [...this.taskService.tasks()].sort((a, b) => (b.isOverdue ? 1 : 0) - (a.isOverdue ? 1 : 0)),
  );

  ngOnInit(): void {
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
