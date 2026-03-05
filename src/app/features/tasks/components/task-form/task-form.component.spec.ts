import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskFormComponent, futureDateValidator } from './task-form.component';
import { TaskService } from '../../../../core/services/task.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { FormControl } from '@angular/forms';

describe('futureDateValidator', () => {
  it('should return null for future dates', () => {
    const control = new FormControl(new Date(Date.now() + 86400000));
    const result = futureDateValidator(control);
    expect(result).toBeNull();
  });

  it('should return pastDate error for past dates', () => {
    const control = new FormControl(new Date('2020-01-01'));
    const result = futureDateValidator(control);
    expect(result).toEqual({ pastDate: true });
  });

  it('should return null when control value is empty', () => {
    const control = new FormControl(null);
    const result = futureDateValidator(control);
    expect(result).toBeNull();
  });
});

describe('TaskFormComponent', () => {
  let component: TaskFormComponent;
  let fixture: ComponentFixture<TaskFormComponent>;
  let taskServiceSpy: jasmine.SpyObj<TaskService>;

  beforeEach(async () => {
    taskServiceSpy = jasmine.createSpyObj('TaskService', ['createTask', 'updateTask'], {
      assignees: jasmine
        .createSpy()
        .and.returnValue([{ id: 'user-001', name: 'John Doe', avatar: 'JD', email: 'john@test.com' }]),
    });

    await TestBed.configureTestingModule({
      imports: [TaskFormComponent],
      providers: [
        provideAnimationsAsync(),
        { provide: TaskService, useValue: taskServiceSpy },
        { provide: MatDialogRef, useValue: { close: jasmine.createSpy('close') } },
        { provide: MAT_DIALOG_DATA, useValue: null },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should have invalid form when title is empty', () => {
    component.form.patchValue({ title: '' });
    expect(component.form.get('title')?.invalid).toBeTrue();
  });

  it('should have invalid form when title is too short', () => {
    component.form.patchValue({ title: 'AB' });
    expect(component.form.get('title')?.hasError('minlength')).toBeTrue();
  });

  it('should be valid with proper values', () => {
    component.form.patchValue({
      title: 'Valid Task Title',
      status: 'todo',
      priority: 'high',
      dueDate: new Date(Date.now() + 86400000),
      assigneeId: 'user-001',
    });
    expect(component.form.get('title')?.valid).toBeTrue();
  });

  it('should call createTask when submitting a new task', () => {
    component.form.patchValue({
      title: 'New Task',
      description: 'Description',
      status: 'todo',
      priority: 'high',
      dueDate: new Date(Date.now() + 86400000),
      assigneeId: 'user-001',
      tags: 'Frontend, Backend',
    });
    component.submit();
    expect(taskServiceSpy.createTask).toHaveBeenCalled();
  });

  it('should not submit when form is invalid', () => {
    component.form.patchValue({ title: '' });
    component.submit();
    expect(taskServiceSpy.createTask).not.toHaveBeenCalled();
  });
});
