import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatsCardComponent } from './stats-card.component';
import { Statistic } from '../../../../core/models/statistics.model';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

const mockStat: Statistic = {
  id: 'stat-001',
  title: 'Total Tasks',
  icon: '📋',
  value: 42,
  change: '+5',
  changeLabel: 'from last week',
  changeType: 'positive',
  color: '#1976D2',
};

describe('StatsCardComponent', () => {
  let component: StatsCardComponent;
  let fixture: ComponentFixture<StatsCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatsCardComponent],
      providers: [provideAnimationsAsync()],
    }).compileComponents();

    fixture = TestBed.createComponent(StatsCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('stat', mockStat);
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should display stat title', () => {
    const title = fixture.nativeElement.querySelector('.stat-title');
    expect(title?.textContent?.trim()).toContain('Total Tasks');
  });

  it('should display stat value', () => {
    const value = fixture.nativeElement.querySelector('.stat-value');
    expect(value?.textContent?.trim()).toContain('42');
  });

  it('should apply positive change class', () => {
    const change = fixture.nativeElement.querySelector('.stat-change');
    expect(change?.classList).toContain('change-positive');
  });

  it('should apply negative change class for negative changeType', () => {
    fixture.componentRef.setInput('stat', { ...mockStat, changeType: 'negative' });
    fixture.detectChanges();
    const change = fixture.nativeElement.querySelector('.stat-change');
    expect(change?.classList).toContain('change-negative');
  });

  it('should display stat icon', () => {
    const icon = fixture.nativeElement.querySelector('.icon');
    expect(icon?.textContent?.trim()).toContain('📋');
  });
});
