import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  OnDestroy,
  viewChild,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { Task } from '../../../../core/models/task.model';

Chart.register(...registerables);

@Component({
  selector: 'app-task-analytics',
  standalone: true,
  imports: [MatCardModule, MatTabsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './task-analytics.component.html',
  styleUrl: './task-analytics.component.scss',
})
export class TaskAnalyticsComponent implements AfterViewInit, OnDestroy {
  readonly tasks = input.required<Task[]>();

  private readonly statusCanvasRef = viewChild<ElementRef<HTMLCanvasElement>>('statusChart');
  private readonly priorityCanvasRef = viewChild<ElementRef<HTMLCanvasElement>>('priorityChart');

  private statusChart?: Chart;
  private priorityChart?: Chart;

  ngAfterViewInit(): void {
    this.initStatusChart();
    this.initPriorityChart();
  }

  ngOnDestroy(): void {
    this.statusChart?.destroy();
    this.priorityChart?.destroy();
  }

  onTabChange(index: number): void {
    setTimeout(() => {
      if (index === 0) this.statusChart?.update();
      if (index === 1) this.priorityChart?.update();
    }, 50);
  }

  private initStatusChart(): void {
    const canvas = this.statusCanvasRef()?.nativeElement;
    if (!canvas) return;
    const tasks = this.tasks();
    const todo = tasks.filter((t) => t.status === 'todo').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const done = tasks.filter((t) => t.status === 'done').length;

    const config: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: {
        labels: ['To Do', 'In Progress', 'Done'],
        datasets: [
          { data: [todo, inProgress, done], backgroundColor: ['#64B5F6', '#FFB74D', '#81C784'], borderWidth: 2 },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } },
    };
    this.statusChart = new Chart(canvas, config);
  }

  private initPriorityChart(): void {
    const canvas = this.priorityCanvasRef()?.nativeElement;
    if (!canvas) return;
    const tasks = this.tasks();
    const high = tasks.filter((t) => t.priority === 'high').length;
    const medium = tasks.filter((t) => t.priority === 'medium').length;
    const low = tasks.filter((t) => t.priority === 'low').length;

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels: ['High', 'Medium', 'Low'],
        datasets: [{ label: 'Tasks', data: [high, medium, low], backgroundColor: ['#EF5350', '#FFA726', '#66BB6A'] }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
      },
    };
    this.priorityChart = new Chart(canvas, config);
  }
}
