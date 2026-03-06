import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskListComponent } from './task-list.component';
import { TaskService } from '../../../../core/services/task.service';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

describe('TaskListComponent', () => {
  let component: TaskListComponent;
  let fixture: ComponentFixture<TaskListComponent>;
  let taskServiceSpy: jasmine.SpyObj<TaskService>;
  let dialogSpy: jasmine.SpyObj<MatDialog>;

  beforeEach(async () => {
    taskServiceSpy = jasmine.createSpyObj(
      'TaskService',
      ['loadTasks', 'exportToCSV', 'updateFilters', 'resetFilters', 'deleteTask'],
      {
        loading: jasmine.createSpy().and.returnValue(false),
        filteredTasks: jasmine.createSpy().and.returnValue([]),
        tasksByStatus: jasmine.createSpy().and.returnValue({ todo: [], in_progress: [], done: [] }),
        assignees: jasmine.createSpy().and.returnValue([]),
      },
    );
    dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);

    await TestBed.configureTestingModule({
      imports: [TaskListComponent],
      providers: [
        provideAnimationsAsync(),
        { provide: TaskService, useValue: taskServiceSpy },
        { provide: MatDialog, useValue: dialogSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should call loadTasks on init', () => {
    expect(taskServiceSpy.loadTasks).toHaveBeenCalled();
  });

  it('should open task form dialog when openForm is called', () => {
    dialogSpy.open.and.returnValue({
      afterClosed: () => ({ subscribe: () => {} }),
    } as unknown as MatDialogRef<unknown>);
    component.openForm(null);
    expect(dialogSpy.open).toHaveBeenCalled();
  });

  it('should open confirm dialog when confirmDelete is called', () => {
    dialogSpy.open.and.returnValue({
      afterClosed: () => ({ subscribe: (cb: (result: boolean) => void) => cb(false) }),
    } as unknown as MatDialogRef<unknown>);
    component.confirmDelete('task-001');
    expect(dialogSpy.open).toHaveBeenCalled();
  });

  it('should call deleteTask when deletion is confirmed', () => {
    dialogSpy.open.and.returnValue({
      afterClosed: () => ({ subscribe: (cb: (result: boolean) => void) => cb(true) }),
    } as unknown as MatDialogRef<unknown>);
    component.confirmDelete('task-001');
    expect(taskServiceSpy.deleteTask).toHaveBeenCalledWith('task-001');
  });
});
