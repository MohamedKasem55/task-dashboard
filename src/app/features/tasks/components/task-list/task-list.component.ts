import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Task } from '../../../../core/models/task.model';
import { TaskService } from '../../../../core/services/task.service';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSkeletonComponent } from '../../../../shared/components/loading-skeleton/loading-skeleton.component';
import { TaskCardComponent } from '../task-card/task-card.component';
import { TaskFiltersComponent } from '../task-filters/task-filters.component';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    TaskCardComponent,
    TaskFiltersComponent,
    LoadingSkeletonComponent,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatTooltipModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="task-list-container">
      <div class="list-header">
        <h1>Tasks</h1>
        <div class="header-actions">
          <button mat-stroked-button (click)="taskService.exportToCSV()" matTooltip="Export as CSV">
            <mat-icon>download</mat-icon> Export
          </button>
          <button mat-flat-button color="primary" (click)="openForm(null)"><mat-icon>add</mat-icon> New Task</button>
        </div>
      </div>

      <app-task-filters
        [assignees]="taskService.assignees()"
        (filtersChange)="taskService.updateFilters($event)"
        (reset)="taskService.resetFilters()"
      />

      @if (taskService.loading()) {
        <app-loading-skeleton [count]="4" height="120px" />
      } @else {
        <mat-tab-group animationDuration="200ms" class="task-tabs">
          <mat-tab>
            <ng-template mat-tab-label>
              All <span class="tab-count">{{ taskService.filteredTasks().length }}</span>
            </ng-template>
            <div class="task-grid">
              @for (task of taskService.filteredTasks(); track task.id) {
                <app-task-card [task]="task" (edit)="openForm($event)" (delete)="confirmDelete($event)" />
              } @empty {
                <div class="empty-state">
                  <mat-icon>assignment</mat-icon>
                  <p>No tasks found. Try adjusting the filters.</p>
                </div>
              }
            </div>
          </mat-tab>

          <mat-tab>
            <ng-template mat-tab-label>
              To Do <span class="tab-count">{{ taskService.tasksByStatus().todo.length }}</span>
            </ng-template>
            <div class="task-grid">
              @for (task of taskService.tasksByStatus().todo; track task.id) {
                <app-task-card [task]="task" (edit)="openForm($event)" (delete)="confirmDelete($event)" />
              } @empty {
                <div class="empty-state">
                  <mat-icon>check_circle_outline</mat-icon>
                  <p>All caught up!</p>
                </div>
              }
            </div>
          </mat-tab>

          <mat-tab>
            <ng-template mat-tab-label>
              In Progress <span class="tab-count">{{ taskService.tasksByStatus().in_progress.length }}</span>
            </ng-template>
            <div class="task-grid">
              @for (task of taskService.tasksByStatus().in_progress; track task.id) {
                <app-task-card [task]="task" (edit)="openForm($event)" (delete)="confirmDelete($event)" />
              } @empty {
                <div class="empty-state">
                  <mat-icon>hourglass_empty</mat-icon>
                  <p>No tasks in progress.</p>
                </div>
              }
            </div>
          </mat-tab>

          <mat-tab>
            <ng-template mat-tab-label>
              Done <span class="tab-count">{{ taskService.tasksByStatus().done.length }}</span>
            </ng-template>
            <div class="task-grid">
              @for (task of taskService.tasksByStatus().done; track task.id) {
                <app-task-card [task]="task" (edit)="openForm($event)" (delete)="confirmDelete($event)" />
              } @empty {
                <div class="empty-state">
                  <mat-icon>pending_actions</mat-icon>
                  <p>No completed tasks yet.</p>
                </div>
              }
            </div>
          </mat-tab>
        </mat-tab-group>
      }
    </div>
  `,
  styles: [
    `
      .task-list-container {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .list-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .list-header h1 {
        margin: 0;
        font-size: 24px;
        font-weight: 600;
      }
      .header-actions {
        display: flex;
        gap: 8px;
      }
      .task-tabs {
        margin-top: 8px;
      }
      .tab-count {
        background: #e3f2fd;
        color: #1565c0;
        border-radius: 12px;
        padding: 1px 8px;
        font-size: 12px;
        margin-left: 6px;
        font-weight: 600;
      }
      .task-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 16px;
        padding: 16px 0;
      }
      .empty-state {
        grid-column: 1 / -1;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 48px;
        color: #9e9e9e;
        mat-icon {
          font-size: 48px;
          width: 48px;
          height: 48px;
          margin-bottom: 12px;
        }
      }
      @media (max-width: 600px) {
        .task-grid {
          grid-template-columns: 1fr;
        }
        .list-header {
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
        }
      }
    `,
  ],
})
export class TaskListComponent implements OnInit {
  readonly taskService = inject(TaskService);
  private readonly dialog = inject(MatDialog);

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
