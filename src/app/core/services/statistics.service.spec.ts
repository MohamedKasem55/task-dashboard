import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { StatisticsService } from './statistics.service';
import { NotificationService } from './notification.service';
import { StatisticsResponse } from '../models/statistics.model';

const mockStats: StatisticsResponse = {
  statistics: [
    {
      id: 'stat-001',
      title: 'Total Tasks',
      icon: '📊',
      value: 156,
      change: '+12',
      changeLabel: 'this week',
      changeType: 'positive',
      color: '#1976D2',
    },
  ],
  lastUpdated: new Date().toISOString(),
};

describe('StatisticsService', () => {
  let service: StatisticsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    const notificationSpy = jasmine.createSpyObj('NotificationService', ['success', 'error']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        StatisticsService,
        { provide: NotificationService, useValue: notificationSpy },
      ],
    });

    service = TestBed.inject(StatisticsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load statistics and update signal', () => {
    service.loadStatistics();
    const req = httpMock.expectOne('/assets/data/statistics.json');
    req.flush(mockStats);
    expect(service.statistics()?.statistics.length).toBe(1);
    expect(service.statistics()?.statistics[0].value).toBe(156);
  });

  it('should set loading states correctly', () => {
    service.loadStatistics();
    expect(service.loading()).toBeTrue();
    const req = httpMock.expectOne('/assets/data/statistics.json');
    req.flush(mockStats);
    expect(service.loading()).toBeFalse();
  });
});
