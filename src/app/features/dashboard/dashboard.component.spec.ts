import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { StatisticsService } from '../../core/services/statistics.service';
import { TaskService } from '../../core/services/task.service';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient } from '@angular/common/http';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let statisticsServiceSpy: jasmine.SpyObj<StatisticsService>;
  let taskServiceSpy: jasmine.SpyObj<TaskService>;

  beforeEach(async () => {
    statisticsServiceSpy = jasmine.createSpyObj('StatisticsService', ['loadStatistics'], {
      loading: jasmine.createSpy().and.returnValue(false),
      statistics: jasmine.createSpy().and.returnValue(null),
    });
    taskServiceSpy = jasmine.createSpyObj('TaskService', ['loadTasks'], {
      loading: jasmine.createSpy().and.returnValue(false),
      tasks: jasmine.createSpy().and.returnValue([]),
      activities: jasmine.createSpy().and.returnValue([]),
    });

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideAnimationsAsync(),
        provideHttpClient(),
        { provide: StatisticsService, useValue: statisticsServiceSpy },
        { provide: TaskService, useValue: taskServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should call loadStatistics on init', () => {
    expect(statisticsServiceSpy.loadStatistics).toHaveBeenCalled();
  });

  it('should call loadTasks on init', () => {
    expect(taskServiceSpy.loadTasks).toHaveBeenCalled();
  });

  it('should inject statsService and taskService via constructor', () => {
    expect(component.statsService).toBe(statisticsServiceSpy);
    expect(component.taskService).toBe(taskServiceSpy);
  });
});
