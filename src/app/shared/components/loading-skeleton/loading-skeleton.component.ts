import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-loading-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      .skeleton-wrapper {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .skeleton-item {
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: shimmer 1.5s infinite;
        border-radius: 4px;
      }
      @keyframes shimmer {
        0% {
          background-position: 200% 0;
        }
        100% {
          background-position: -200% 0;
        }
      }
    `,
  ],
  template: `
    <div class="skeleton-wrapper" role="status" aria-label="Loading content...">
      @for (item of items(); track item) {
        <div class="skeleton-item" [style.height]="height()" [style.width]="width()"></div>
      }
    </div>
  `,
})
export class LoadingSkeletonComponent {
  readonly count = input(3);
  readonly height = input('60px');
  readonly width = input('100%');

  readonly items = computed(() => Array.from({ length: this.count() }, (_, i) => i));
}
