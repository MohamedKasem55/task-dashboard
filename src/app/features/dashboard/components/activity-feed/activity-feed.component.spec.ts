import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivityFeedComponent } from './activity-feed.component';
import { Activity } from '../../../../core/models/activity.model';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

const mockActivities: Activity[] = [
  {
    id: 'act-001',
    taskId: 'task-001',
    taskTitle: 'Fix login bug',
    action: 'created',
    performedBy: 'Alice',
    timestamp: new Date('2024-01-01T10:00:00'),
  },
  {
    id: 'act-002',
    taskId: 'task-002',
    taskTitle: 'Update docs',
    action: 'updated',
    performedBy: 'Bob',
    timestamp: new Date('2024-01-02T11:00:00'),
  },
];

describe('ActivityFeedComponent', () => {
  let component: ActivityFeedComponent;
  let fixture: ComponentFixture<ActivityFeedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActivityFeedComponent],
      providers: [provideAnimationsAsync()],
    }).compileComponents();

    fixture = TestBed.createComponent(ActivityFeedComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('activities', mockActivities);
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should render activity items', () => {
    const items = fixture.nativeElement.querySelectorAll('.feed-item');
    expect(items.length).toBe(2);
  });

  it('should show empty state when no activities', () => {
    fixture.componentRef.setInput('activities', []);
    fixture.detectChanges();
    const empty = fixture.nativeElement.querySelector('.empty');
    expect(empty).toBeTruthy();
  });

  it('should not show empty state when activities present', () => {
    const empty = fixture.nativeElement.querySelector('.empty');
    expect(empty).toBeNull();
  });

  it('should return correct meta for known action', () => {
    const meta = component.getMeta('created');
    expect(meta.icon).toBe('add_circle');
    expect(meta.color).toBe('#1976D2');
  });

  it('should fallback to updated meta for unknown action', () => {
    const meta = component.getMeta('unknown_action');
    expect(meta.icon).toBe('edit');
  });

  it('should display performer name', () => {
    const text = fixture.nativeElement.querySelector('.feed-text');
    expect(text?.textContent).toContain('Alice');
  });
});
