import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { Task } from '../models/task.model';
import { NotificationService } from './notification.service';

const mockTask: Task = {
  id: 'task-001',
  title: 'Test Task',
  description: 'Test Description',
  status: 'todo',
  priority: 'high',
  dueDate: '2030-12-31',
  assignee: { id: 'user-001', name: 'John Doe', avatar: 'JD', email: 'john@test.com' },
  tags: ['Frontend'],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;
  let notificationSpy: jasmine.SpyObj<NotificationService>;

  beforeEach(() => {
    notificationSpy = jasmine.createSpyObj('NotificationService', ['success', 'error', 'info']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        TaskService,
        { provide: NotificationService, useValue: notificationSpy },
      ],
    });

    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadTasks', () => {
    it('should load tasks and update the tasks signal', () => {
      service.loadTasks();
      const req = httpMock.expectOne('/assets/data/tasks.json');
      expect(req.request.method).toBe('GET');
      req.flush({ tasks: [mockTask], meta: { totalCount: 1, lastUpdated: new Date().toISOString() } });
      expect(service.tasks().length).toBe(1);
      expect(service.tasks()[0].title).toBe('Test Task');
    });

    it('should handle HTTP error gracefully', () => {
      service.loadTasks();
      const req = httpMock.expectOne('/assets/data/tasks.json');
      req.error(new ProgressEvent('error'));
      expect(service.tasks().length).toBe(0);
      expect(notificationSpy.error).toHaveBeenCalledWith('Failed to load tasks');
    });

    it('should set loading to false after response', () => {
      service.loadTasks();
      expect(service.loading()).toBeTrue();
      const req = httpMock.expectOne('/assets/data/tasks.json');
      req.flush({ tasks: [], meta: { totalCount: 0, lastUpdated: '' } });
      expect(service.loading()).toBeFalse();
    });
  });

  describe('createTask', () => {
    it('should add a new task with generated id', () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, createdAt: _c, updatedAt: _u, ...taskInput } = mockTask;
      service.createTask(taskInput);
      expect(service.tasks().length).toBe(1);
      expect(service.tasks()[0].id).toContain('task-');
      expect(notificationSpy.success).toHaveBeenCalledWith('Task created successfully');
    });
  });

  describe('updateTask', () => {
    beforeEach(() => {
      service['_tasks'].set([mockTask]);
    });

    it('should update an existing task', () => {
      service.updateTask('task-001', { title: 'Updated Title' });
      expect(service.tasks()[0].title).toBe('Updated Title');
      expect(notificationSpy.success).toHaveBeenCalledWith('Task updated successfully');
    });

    it('should set completedAt when status changes to done', () => {
      service.updateTask('task-001', { status: 'done' });
      expect(service.tasks()[0].completedAt).toBeTruthy();
    });
  });

  describe('deleteTask', () => {
    beforeEach(() => {
      service['_tasks'].set([mockTask]);
    });

    it('should remove the task', () => {
      service.deleteTask('task-001');
      expect(service.tasks().length).toBe(0);
      expect(notificationSpy.success).toHaveBeenCalledWith('Task deleted successfully');
    });
  });

  describe('filteredTasks', () => {
    beforeEach(() => {
      service['_tasks'].set([
        mockTask,
        { ...mockTask, id: 'task-002', title: 'Another Task', status: 'done', priority: 'low' },
      ]);
    });

    it('should filter by search text', () => {
      service.updateFilters({ search: 'Test Task' });
      expect(service.filteredTasks().length).toBe(1);
    });

    it('should filter by status', () => {
      service.updateFilters({ status: 'done' });
      expect(service.filteredTasks().length).toBe(1);
      expect(service.filteredTasks()[0].id).toBe('task-002');
    });

    it('should filter by priority', () => {
      service.updateFilters({ priority: 'high' });
      expect(service.filteredTasks().length).toBe(1);
    });

    it('should reset filters', () => {
      service.updateFilters({ search: 'Test' });
      service.resetFilters();
      expect(service.filteredTasks().length).toBe(2);
    });
  });

  describe('tasksByStatus', () => {
    it('should group tasks by status', () => {
      service['_tasks'].set([
        { ...mockTask, status: 'todo' },
        { ...mockTask, id: 'task-002', status: 'in_progress' },
        { ...mockTask, id: 'task-003', status: 'done' },
      ]);
      const grouped = service.tasksByStatus();
      expect(grouped.todo.length).toBe(1);
      expect(grouped.in_progress.length).toBe(1);
      expect(grouped.done.length).toBe(1);
    });
  });
});
