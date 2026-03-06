import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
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
  templateUrl: './task-filters.component.html',
  styleUrl: './task-filters.component.scss',
})
export class TaskFiltersComponent {
  readonly assignees = input.required<{ id: string; name: string }[]>();
  readonly filtersChange = output<Partial<TaskFilters>>();
  readonly reset = output<void>();

  readonly form: FormGroup;

  constructor(private readonly fb: FormBuilder) {
    this.form = this.fb.group({
      search: [''],
      status: [''],
      priority: [''],
      assigneeId: [''],
    });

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
