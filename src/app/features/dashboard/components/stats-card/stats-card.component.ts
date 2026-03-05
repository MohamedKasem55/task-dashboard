import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Statistic } from '../../../../core/models/statistics.model';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [MatCardModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-card class="stats-card" [style.--accent-color]="stat().color">
      <mat-card-content>
        <div class="card-body">
          <div class="icon-container">
            <span class="icon">{{ stat().icon }}</span>
          </div>
          <div class="stats-info">
            <p class="stat-title">{{ stat().title }}</p>
            <p class="stat-value">{{ stat().value }}</p>
            <p class="stat-change" [class]="'change-' + stat().changeType">
              {{ stat().change }} {{ stat().changeLabel }}
            </p>
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `
      .stats-card {
        transition:
          transform 0.2s,
          box-shadow 0.2s;
        border-top: 3px solid var(--accent-color, #1976d2);
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
        }
      }
      .card-body {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .icon-container {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        background: color-mix(in srgb, var(--accent-color) 15%, white);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .icon {
        font-size: 28px;
        line-height: 1;
      }
      .stat-title {
        margin: 0;
        font-size: 13px;
        color: #666;
        font-weight: 500;
      }
      .stat-value {
        margin: 4px 0;
        font-size: 28px;
        font-weight: 700;
        color: #1a1a1a;
      }
      .stat-change {
        margin: 0;
        font-size: 12px;
        font-weight: 500;
      }
      .change-positive {
        color: #2e7d32;
      }
      .change-negative {
        color: #c62828;
      }
      .change-neutral {
        color: #666;
      }
    `,
  ],
})
export class StatsCardComponent {
  readonly stat = input.required<Statistic>();
}
