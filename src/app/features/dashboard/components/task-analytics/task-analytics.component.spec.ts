import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskAnalyticsComponent } from './task-analytics.component';
import { Task } from '../../../../core/models/task.model';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

const mockTasks: Task[] = [
  {
    id: 'task-001',
    title: 'Task 1',
    description: '',
    status: 'todo',
    priority: 'high',
    dueDate: '2030-12-31',
    isOverdue: false,
    assignee: { id: 'u1', name: 'Alice', avatar: 'AL', email: 'alice@test.com' },
    tags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-002',
    title: 'Task 2',
    description: '',
    status: 'done',
    priority: 'low',
    dueDate: '2030-12-31',
    isOverdue: false,
    assignee: { id: 'u2', name: 'Bob', avatar: 'BO', email: 'bob@test.com' },
    tags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

describe('TaskAnalyticsComponent', () => {
  let component: TaskAnalyticsComponent;
  let fixture: ComponentFixture<TaskAnalyticsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskAnalyticsComponent],
      providers: [provideAnimationsAsync()],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskAnalyticsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('tasks', mockTasks);
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should render two tabs', () => {
    const tabs = fixture.nativeElement.querySelectorAll('.mat-mdc-tab');
    expect(tabs.length).toBe(2);
  });

  it('should destroy charts on destroy', () => {
    expect(() => component.ngOnDestroy()).not.toThrow();
  });

  it('should call onTabChange without error', () => {
    expect(() => component.onTabChange(0)).not.toThrow();
    expect(() => component.onTabChange(1)).not.toThrow();
  });
});
