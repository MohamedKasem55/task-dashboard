import { ChangeDetectionStrategy, Component, computed, Inject, Signal } from '@angular/core';
import {
  AbstractControl,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
  FormBuilder,
  FormGroup,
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
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.scss',
})
export class TaskFormComponent {
  readonly isEdit: Signal<boolean>;
  readonly assignees: TaskService['assignees'];
  readonly form: FormGroup;

  constructor(
    private readonly taskService: TaskService,
    private readonly fb: FormBuilder,
    readonly dialogRef: MatDialogRef<TaskFormComponent>,
    @Inject(MAT_DIALOG_DATA) readonly existingTask: Task | null,
  ) {
    this.isEdit = computed(() => !!this.existingTask);
    this.assignees = this.taskService.assignees;
    this.form = this.fb.group({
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
  }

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
