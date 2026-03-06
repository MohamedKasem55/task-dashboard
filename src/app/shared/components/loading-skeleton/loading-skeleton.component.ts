import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-loading-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './loading-skeleton.component.html',
  styleUrl: './loading-skeleton.component.scss',
})
export class LoadingSkeletonComponent {
  readonly count = input(3);
  readonly height = input('60px');
  readonly width = input('100%');

  readonly items = computed(() => Array.from({ length: this.count() }, (_, i) => i));
}
