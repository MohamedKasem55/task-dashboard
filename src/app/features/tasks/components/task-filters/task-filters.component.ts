import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { TaskFilters } from '../../../../core/models/task.model';

@Component({
  selector: 'app-task-filters',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="filters-bar" [formGroup]="form">
      <mat-form-field appearance="outline" class="search-field">
        <mat-label>Search tasks...</mat-label>
        <mat-icon matPrefix>search</mat-icon>
        <input matInput formControlName="search" />
        @if (form.get('search')?.value) {
          <button matSuffix mat-icon-button (click)="form.get('search')?.setValue('')" aria-label="Clear search">
            <mat-icon>close</mat-icon>
          </button>
        }
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Status</mat-label>
        <mat-select formControlName="status">
          <mat-option value="">All</mat-option>
          <mat-option value="todo">To Do</mat-option>
          <mat-option value="in_progress">In Progress</mat-option>
          <mat-option value="done">Done</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Priority</mat-label>
        <mat-select formControlName="priority">
          <mat-option value="">All</mat-option>
          <mat-option value="high">High</mat-option>
          <mat-option value="medium">Medium</mat-option>
          <mat-option value="low">Low</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Assignee</mat-label>
        <mat-select formControlName="assigneeId">
          <mat-option value="">All</mat-option>
          @for (user of assignees(); track user.id) {
            <mat-option [value]="user.id">{{ user.name }}</mat-option>
          }
        </mat-select>
      </mat-form-field>

      <button mat-stroked-button (click)="reset.emit()" class="reset-btn">
        <mat-icon>filter_list_off</mat-icon> Reset
      </button>
    </div>
  `,
  styles: [
    `
      .filters-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        align-items: flex-start;
        padding: 16px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
      }
      .search-field {
        flex: 1;
        min-width: 200px;
      }
      mat-form-field {
        min-width: 140px;
      }
      .reset-btn {
        align-self: center;
        height: 56px;
      }
      @media (max-width: 768px) {
        mat-form-field,
        .search-field {
          width: 100%;
          min-width: unset;
        }
      }
    `,
  ],
})
export class TaskFiltersComponent {
  readonly assignees = input.required<{ id: string; name: string }[]>();
  readonly filtersChange = output<Partial<TaskFilters>>();
  readonly reset = output<void>();

  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.group({
    search: [''],
    status: [''],
    priority: [''],
    assigneeId: [''],
  });

  constructor() {
    this.form
      .get('search')!
      .valueChanges.pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((search) => this.filtersChange.emit({ search: search ?? '' }));
    ['status', 'priority', 'assigneeId'].forEach((key) => {
      this.form
        .get(key)!
        .valueChanges.subscribe((value) => this.filtersChange.emit({ [key]: value ?? '' } as Partial<TaskFilters>));
    });
  }
}
