import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, of } from 'rxjs';
import { StatisticsResponse } from '../models/statistics.model';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class StatisticsService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);

  private readonly _statistics = signal<StatisticsResponse | null>(null);
  private readonly _loading = signal(false);

  readonly statistics = this._statistics.asReadonly();
  readonly loading = this._loading.asReadonly();

  loadStatistics(): void {
    this._loading.set(true);
    this.http
      .get<StatisticsResponse>('/assets/data/statistics.json')
      .pipe(
        catchError(() => {
          this.notification.error('Failed to load statistics');
          return of(null);
        }),
      )
      .subscribe((data) => {
        this._statistics.set(data);
        this._loading.set(false);
      });
  }
}
