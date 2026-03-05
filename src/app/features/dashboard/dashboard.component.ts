import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { StatisticsService } from '../../core/services/statistics.service';
import { TaskService } from '../../core/services/task.service';
import { LoadingSkeletonComponent } from '../../shared/components/loading-skeleton/loading-skeleton.component';
import { ActivityFeedComponent } from './components/activity-feed/activity-feed.component';
import { StatsCardComponent } from './components/stats-card/stats-card.component';
import { TaskAnalyticsComponent } from './components/task-analytics/task-analytics.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    StatsCardComponent,
    TaskAnalyticsComponent,
    ActivityFeedComponent,
    LoadingSkeletonComponent,
    MatProgressBarModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dashboard-container">
      <h1 class="page-title">Dashboard Overview</h1>

      <!-- Statistics Cards -->
      @if (statsService.loading()) {
        <div class="stats-grid">
          <app-loading-skeleton [count]="1" height="100px" />
          <app-loading-skeleton [count]="1" height="100px" />
          <app-loading-skeleton [count]="1" height="100px" />
          <app-loading-skeleton [count]="1" height="100px" />
        </div>
      } @else {
        <div class="stats-grid">
          @for (stat of statsService.statistics()?.statistics ?? []; track stat.id) {
            <app-stats-card [stat]="stat" />
          }
        </div>
      }

      <!-- Analytics + Activity -->
      @if (taskService.loading()) {
        <app-loading-skeleton [count]="2" height="340px" />
      } @else {
        <div class="content-grid">
          <app-task-analytics [tasks]="taskService.tasks()" class="analytics-panel" />
          <app-activity-feed [activities]="taskService.activities()" class="activity-panel" />
        </div>
      }
    </div>
  `,
  styles: [
    `
      .dashboard-container {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }
      .page-title {
        margin: 0 0 8px;
        font-size: 24px;
        font-weight: 600;
      }
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
      }
      .content-grid {
        display: grid;
        grid-template-columns: 1fr 380px;
        gap: 16px;
      }
      @media (max-width: 1100px) {
        .stats-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 768px) {
        .stats-grid {
          grid-template-columns: 1fr;
        }
        .content-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  readonly statsService = inject(StatisticsService);
  readonly taskService = inject(TaskService);

  ngOnInit(): void {
    this.statsService.loadStatistics();
    this.taskService.loadTasks();
  }
}
