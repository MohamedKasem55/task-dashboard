import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Task } from '../../../../core/models/task.model';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatTooltipModule,
    MatBadgeModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-card class="task-card" [class.overdue]="task().isOverdue" [attr.aria-label]="task().title">
      <mat-card-header>
        <div class="card-header-content">
          <div class="header-left">
            <span class="priority-badge" [class]="'priority-' + task().priority">
              {{ task().priority | titlecase }}
            </span>
            @if (task().isOverdue) {
              <span class="overdue-badge"> <mat-icon inline>warning</mat-icon> Overdue </span>
            }
          </div>
          <button mat-icon-button [matMenuTriggerFor]="menu" aria-label="Task actions">
            <mat-icon>more_vert</mat-icon>
          </button>
          <mat-menu #menu="matMenu">
            <button mat-menu-item (click)="edit.emit(task())"><mat-icon>edit</mat-icon><span>Edit</span></button>
            <button mat-menu-item (click)="delete.emit(task().id)" class="delete-action">
              <mat-icon>delete</mat-icon><span>Delete</span>
            </button>
          </mat-menu>
        </div>
      </mat-card-header>

      <mat-card-content>
        <h3 class="task-title" [matTooltip]="task().title">{{ task().title }}</h3>
        <p class="task-description">{{ task().description }}</p>

        <div class="task-meta">
          <div class="assignee">
            <div class="avatar" [style.background]="avatarColor(task().assignee.avatar)">
              {{ task().assignee.avatar }}
            </div>
            <span>{{ task().assignee.name }}</span>
          </div>
          <div class="due-date" [class.overdue-date]="task().isOverdue">
            <mat-icon inline>calendar_today</mat-icon>
            {{ task().dueDate | date: 'MMM d' }}
          </div>
        </div>

        @if (task().tags.length) {
          <div class="tags">
            @for (tag of task().tags; track tag) {
              <mat-chip class="tag-chip">{{ tag }}</mat-chip>
            }
          </div>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `
      .task-card {
        cursor: pointer;
        transition:
          transform 0.2s,
          box-shadow 0.2s;
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
        }
        &.overdue {
          border-left: 3px solid #d32f2f;
        }
      }
      .card-header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
      }
      .header-left {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .priority-badge {
        padding: 2px 8px;
        border-radius: 12px;
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        &.priority-high {
          background: #ffebee;
          color: #c62828;
        }
        &.priority-medium {
          background: #fff3e0;
          color: #e65100;
        }
        &.priority-low {
          background: #e8f5e9;
          color: #2e7d32;
        }
      }
      .overdue-badge {
        display: flex;
        align-items: center;
        gap: 2px;
        color: #d32f2f;
        font-size: 12px;
        font-weight: 500;
      }
      .task-title {
        margin: 8px 0 4px;
        font-size: 15px;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .task-description {
        color: #666;
        font-size: 13px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        margin: 0 0 12px;
      }
      .task-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
      }
      .assignee {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
      }
      .avatar {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 700;
        color: white;
      }
      .due-date {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: #666;
        &.overdue-date {
          color: #d32f2f;
        }
      }
      .tags {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .tag-chip {
        font-size: 11px;
        height: 22px;
        min-height: 22px;
      }
      .delete-action {
        color: #d32f2f;
      }
    `,
  ],
})
export class TaskCardComponent {
  readonly task = input.required<Task>();
  readonly edit = output<Task>();
  readonly delete = output<string>();

  avatarColor(initials: string): string {
    const colors = ['#1976D2', '#388E3C', '#F57C00', '#7B1FA2', '#C62828', '#00796B'];
    const index = initials.charCodeAt(0) % colors.length;
    return colors[index];
  }
}
