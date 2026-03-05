import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Activity } from '../../../../core/models/activity.model';

const ACTION_META: Record<string, { icon: string; color: string; label: string }> = {
  created: { icon: 'add_circle', color: '#1976D2', label: 'created' },
  updated: { icon: 'edit', color: '#FF6F00', label: 'updated' },
  deleted: { icon: 'delete', color: '#D32F2F', label: 'deleted' },
  completed: { icon: 'check_circle', color: '#388E3C', label: 'completed' },
  status_changed: { icon: 'swap_horiz', color: '#7B1FA2', label: 'changed status of' },
};

@Component({
  selector: 'app-activity-feed',
  standalone: true,
  imports: [DatePipe, MatCardModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-card class="activity-card">
      <mat-card-header>
        <mat-card-title>Recent Activity</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        @if (activities().length === 0) {
          <p class="empty">No recent activity. Start by creating or updating tasks.</p>
        } @else {
          <ul class="feed-list">
            @for (activity of activities(); track activity.id) {
              @let meta = getMeta(activity.action);
              <li class="feed-item">
                <div class="feed-icon" [style.color]="meta.color">
                  <mat-icon>{{ meta.icon }}</mat-icon>
                </div>
                <div class="feed-content">
                  <p class="feed-text">
                    <strong>{{ activity.performedBy }}</strong> {{ meta.label }}
                    <em>{{ activity.taskTitle }}</em>
                  </p>
                  <time class="feed-time">{{ activity.timestamp | date: 'short' }}</time>
                </div>
              </li>
            }
          </ul>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `
      .activity-card {
        height: 100%;
      }
      .empty {
        color: #9e9e9e;
        text-align: center;
        padding: 24px 0;
      }
      .feed-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .feed-item {
        display: flex;
        gap: 12px;
        align-items: flex-start;
      }
      .feed-icon {
        flex-shrink: 0;
        margin-top: 2px;
      }
      .feed-text {
        margin: 0;
        font-size: 13px;
        line-height: 1.4;
      }
      .feed-time {
        font-size: 11px;
        color: #9e9e9e;
        margin-top: 2px;
        display: block;
      }
    `,
  ],
})
export class ActivityFeedComponent {
  readonly activities = input.required<Activity[]>();

  getMeta(action: string): { icon: string; color: string; label: string } {
    return ACTION_META[action] ?? ACTION_META['updated'];
  }
}
