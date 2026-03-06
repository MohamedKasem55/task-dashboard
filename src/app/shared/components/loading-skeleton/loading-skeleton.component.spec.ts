import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadingSkeletonComponent } from './loading-skeleton.component';

describe('LoadingSkeletonComponent', () => {
  let component: LoadingSkeletonComponent;
  let fixture: ComponentFixture<LoadingSkeletonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingSkeletonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadingSkeletonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should render 3 skeleton items by default', () => {
    const items = fixture.nativeElement.querySelectorAll('.skeleton-item');
    expect(items.length).toBe(3);
  });

  it('should render correct number of items when count is set', () => {
    fixture.componentRef.setInput('count', 5);
    fixture.detectChanges();
    const items = fixture.nativeElement.querySelectorAll('.skeleton-item');
    expect(items.length).toBe(5);
  });

  it('should apply the height input to each skeleton item', () => {
    fixture.componentRef.setInput('height', '80px');
    fixture.componentRef.setInput('count', 1);
    fixture.detectChanges();
    const item = fixture.nativeElement.querySelector('.skeleton-item');
    expect(item?.style?.height).toBe('80px');
  });

  it('should apply the width input to each skeleton item', () => {
    fixture.componentRef.setInput('width', '50%');
    fixture.componentRef.setInput('count', 1);
    fixture.detectChanges();
    const item = fixture.nativeElement.querySelector('.skeleton-item');
    expect(item?.style?.width).toBe('50%');
  });

  it('should have accessible status role', () => {
    const wrapper = fixture.nativeElement.querySelector('.skeleton-wrapper');
    expect(wrapper?.getAttribute('role')).toBe('status');
  });
});
