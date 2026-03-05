import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  AbstractControl,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
  FormBuilder,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { Task, TaskPriority, TaskStatus } from '../../../../core/models/task.model';
import { TaskService } from '../../../../core/services/task.service';

/** Validator: due date must not be in the past for new tasks */
export const futureDateValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const selected = new Date(control.value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selected < today ? { pastDate: true } : null;
};

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatChipsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ isEdit() ? 'Edit Task' : 'Create Task' }}</h2>

    <mat-dialog-content>
      <form [formGroup]="form" class="task-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Title</mat-label>
          <input matInput formControlName="title" placeholder="Task title" />
          @if (form.get('title')?.hasError('required') && form.get('title')?.touched) {
            <mat-error>Title is required</mat-error>
          }
          @if (form.get('title')?.hasError('minlength') && form.get('title')?.touched) {
            <mat-error>Title must be at least 3 characters</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="3" placeholder="Task description"></textarea>
        </mat-form-field>

        <div class="form-row">
          <mat-form-field appearance="outline">
            <mat-label>Status</mat-label>
            <mat-select formControlName="status">
              <mat-option value="todo">To Do</mat-option>
              <mat-option value="in_progress">In Progress</mat-option>
              <mat-option value="done">Done</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Priority</mat-label>
            <mat-select formControlName="priority">
              <mat-option value="high">High</mat-option>
              <mat-option value="medium">Medium</mat-option>
              <mat-option value="low">Low</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="form-row">
          <mat-form-field appearance="outline">
            <mat-label>Due Date</mat-label>
            <input matInput [matDatepicker]="picker" formControlName="dueDate" />
            <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
            @if (form.get('dueDate')?.hasError('required') && form.get('dueDate')?.touched) {
              <mat-error>Due date is required</mat-error>
            }
            @if (form.get('dueDate')?.hasError('pastDate') && form.get('dueDate')?.touched) {
              <mat-error>Due date cannot be in the past</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Assignee</mat-label>
            <mat-select formControlName="assigneeId">
              @for (user of assignees(); track user.id) {
                <mat-option [value]="user.id">{{ user.name }}</mat-option>
              }
            </mat-select>
            @if (form.get('assigneeId')?.hasError('required') && form.get('assigneeId')?.touched) {
              <mat-error>Assignee is required</mat-error>
            }
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Tags (comma-separated)</mat-label>
          <input matInput formControlName="tags" placeholder="e.g. Frontend, Backend, Bug Fix" />
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button type="button" [mat-dialog-close]="null">Cancel</button>
      <button mat-flat-button color="primary" [disabled]="form.invalid" (click)="submit()">
        {{ isEdit() ? 'Save Changes' : 'Create Task' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .task-form {
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 480px;
        padding-top: 8px;
      }
      .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
      }
      .full-width {
        width: 100%;
      }
      @media (max-width: 600px) {
        .task-form {
          min-width: unset;
        }
        .form-row {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class TaskFormComponent {
  private readonly taskService = inject(TaskService);
  private readonly fb = inject(FormBuilder);
  readonly dialogRef = inject(MatDialogRef<TaskFormComponent>);
  readonly existingTask = inject<Task | null>(MAT_DIALOG_DATA);

  readonly isEdit = computed(() => !!this.existingTask);
  readonly assignees = this.taskService.assignees;

  readonly form = this.fb.group({
    title: [this.existingTask?.title ?? '', [Validators.required, Validators.minLength(3)]],
    description: [this.existingTask?.description ?? ''],
    status: [this.existingTask?.status ?? ('todo' as TaskStatus), Validators.required],
    priority: [this.existingTask?.priority ?? ('medium' as TaskPriority), Validators.required],
    dueDate: [
      this.existingTask?.dueDate ? new Date(this.existingTask.dueDate) : null,
      [Validators.required, ...(!this.existingTask ? [futureDateValidator] : [])],
    ],
    assigneeId: [this.existingTask?.assignee.id ?? '', Validators.required],
    tags: [this.existingTask?.tags.join(', ') ?? ''],
  });

  submit(): void {
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const assignee = this.taskService.assignees().find((a) => a.id === value.assigneeId)!;
    const tags = (value.tags ?? '')
      .split(',')
      .map((t: string) => t.trim())
      .filter(Boolean);
    const dueDate = value.dueDate instanceof Date ? value.dueDate.toISOString().split('T')[0] : (value.dueDate ?? '');

    const taskData = {
      title: value.title!,
      description: value.description ?? '',
      status: value.status as TaskStatus,
      priority: value.priority as TaskPriority,
      dueDate,
      assignee,
      tags,
    };

    if (this.isEdit() && this.existingTask) {
      this.taskService.updateTask(this.existingTask.id, taskData);
    } else {
      this.taskService.createTask(taskData);
    }
    this.dialogRef.close(true);
  }
}
