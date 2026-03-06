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
  templateUrl: './activity-feed.component.html',
  styleUrl: './activity-feed.component.scss',
})
export class ActivityFeedComponent {
  readonly activities = input.required<Activity[]>();

  getMeta(action: string): { icon: string; color: string; label: string } {
    return ACTION_META[action] ?? ACTION_META['updated'];
  }
}
