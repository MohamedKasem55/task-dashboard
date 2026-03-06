import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDialogComponent, ConfirmDialogData } from './confirm-dialog.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

const mockData: ConfirmDialogData = {
  title: 'Delete Item',
  message: 'Are you sure you want to delete this item?',
  confirmLabel: 'Delete',
  cancelLabel: 'Cancel',
};

describe('ConfirmDialogComponent', () => {
  let component: ConfirmDialogComponent;
  let fixture: ComponentFixture<ConfirmDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
      providers: [
        provideAnimationsAsync(),
        { provide: MAT_DIALOG_DATA, useValue: mockData },
        { provide: MatDialogRef, useValue: { close: jasmine.createSpy('close') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should display the dialog title', () => {
    const title = fixture.nativeElement.querySelector('[mat-dialog-title]');
    expect(title?.textContent?.trim()).toContain('Delete Item');
  });

  it('should display the dialog message', () => {
    const content = fixture.nativeElement.querySelector('mat-dialog-content');
    expect(content?.textContent?.trim()).toContain('Are you sure you want to delete this item?');
  });

  it('should use custom confirmLabel', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button');
    const confirmBtn = Array.from(buttons).find((b: any) => b.textContent?.trim() === 'Delete');
    expect(confirmBtn).toBeTruthy();
  });

  it('should use default labels when not provided', async () => {
    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
      providers: [
        provideAnimationsAsync(),
        { provide: MAT_DIALOG_DATA, useValue: { title: 'Confirm', message: 'Are you sure?' } },
        { provide: MatDialogRef, useValue: { close: jasmine.createSpy('close') } },
      ],
    }).compileComponents();

    const f = TestBed.createComponent(ConfirmDialogComponent);
    f.detectChanges();
    const buttons = f.nativeElement.querySelectorAll('button');
    const confirmBtn = Array.from(buttons).find((b: any) => b.textContent?.trim() === 'Confirm');
    expect(confirmBtn).toBeTruthy();
  });
});
