import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject, forkJoin, of } from 'rxjs';
import { delay, shareReplay, startWith, switchMap, tap, catchError, retry } from 'rxjs/operators';

export interface DashboardSummary {
  totalProjects: number;
  activeProjects: number;
  completedTasks: number;
  pendingTasks: number;
  teamUtilization: number;
}

export interface DashboardChartData {
  projectStatus: Array<{ name: string; value: number }>;
  taskDistribution: Array<{ name: string; value: number }>;
  resourceAllocation: Array<{ name: string; value: number }>;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly refreshSubject = new Subject();
  private readonly summarySubject = new BehaviorSubject(null as DashboardSummary | null);
  private readonly chartDataSubject = new BehaviorSubject(null as DashboardChartData | null);

  readonly summary$ = this.summarySubject.asObservable();
  readonly chartData$ = this.chartDataSubject.asObservable();

  readonly dashboardView$ = this.refreshSubject.pipe(
    startWith(undefined),
    switchMap(() => forkJoin({
      summary: this.getSummary(),
      chartData: this.getChartData()
    }).pipe(
      retry({ count: 2, delay: 500 }),
      catchError((err) => {
        console.error('Dashboard data fetch failed after retries:', err);
        throw err;
      })
    )),
    tap((payload: { summary: DashboardSummary; chartData: DashboardChartData }) => {
      const { summary, chartData } = payload;
      this.summarySubject.next(summary);
      this.chartDataSubject.next(chartData);
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  refresh(): void {
    this.refreshSubject.next();
  }

  getSummary() {
    const summary: DashboardSummary = {
      totalProjects: 18,
      activeProjects: 7,
      completedTasks: 132,
      pendingTasks: 24,
      teamUtilization: 82
    };

    return of(summary).pipe(delay(300));
  }

  getChartData() {
    const data: DashboardChartData = {
      projectStatus: [
        { name: 'Planning', value: 4 },
        { name: 'In Progress', value: 8 },
        { name: 'Completed', value: 6 }
      ],
      taskDistribution: [
        { name: 'Design', value: 20 },
        { name: 'Development', value: 35 },
        { name: 'Testing', value: 18 },
        { name: 'Documentation', value: 12 },
        { name: 'Review', value: 15 }
      ],
      resourceAllocation: [
        { name: 'Engineering', value: 45 },
        { name: 'Operations', value: 25 },
        { name: 'Support', value: 20 },
        { name: 'QA', value: 10 }
      ]
    };

    return of(data).pipe(delay(400));
  }
}
