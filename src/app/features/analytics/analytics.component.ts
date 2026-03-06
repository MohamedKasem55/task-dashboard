import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { TaskService } from '../../core/services/task.service';
import { LoadingSkeletonComponent } from '../../shared/components/loading-skeleton/loading-skeleton.component';
import { ActivityFeedComponent } from '../dashboard/components/activity-feed/activity-feed.component';
import { TaskAnalyticsComponent } from '../dashboard/components/task-analytics/task-analytics.component';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [TaskAnalyticsComponent, ActivityFeedComponent, LoadingSkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.scss',
})
export class AnalyticsComponent implements OnInit {
  constructor(readonly taskService: TaskService) {}

  ngOnInit(): void {
    this.taskService.loadTasks();
  }
}
