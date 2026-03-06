import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskFiltersComponent } from './task-filters.component';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

const mockAssignees = [
  { id: 'u1', name: 'Alice' },
  { id: 'u2', name: 'Bob' },
];

describe('TaskFiltersComponent', () => {
  let component: TaskFiltersComponent;
  let fixture: ComponentFixture<TaskFiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskFiltersComponent],
      providers: [provideAnimationsAsync()],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskFiltersComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('assignees', mockAssignees);
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should initialize form with empty values', () => {
    expect(component.form.get('search')?.value).toBe('');
    expect(component.form.get('status')?.value).toBe('');
    expect(component.form.get('priority')?.value).toBe('');
    expect(component.form.get('assigneeId')?.value).toBe('');
  });

  it('should emit reset event when reset button is clicked', () => {
    spyOn(component.reset, 'emit');
    const resetBtn = fixture.nativeElement.querySelector('.reset-btn');
    resetBtn?.click();
    expect(component.reset.emit).toHaveBeenCalled();
  });

  it('should emit filtersChange when status changes', (done) => {
    component.filtersChange.subscribe((filters) => {
      expect(filters).toEqual({ status: 'done' });
      done();
    });
    component.form.get('status')?.setValue('done');
  });
});
