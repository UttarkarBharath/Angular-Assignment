import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { DashboardService, DashboardChartData, DashboardSummary } from './dashboard.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatProgressSpinnerModule, MatIconModule, MatButtonModule],
  template: `
    <div class="dashboard-shell">
      <div class="dashboard-header">
        <div>
          <h2>Dashboard</h2>
          <p>Overview of delivery performance and team health.</p>
        </div>
      </div>

      <div *ngIf="loading" class="loading-state">
        <mat-spinner diameter="40"></mat-spinner>
      </div>

      <div *ngIf="error && !loading" class="error-state">
        <p class="error-message">{{ error }}</p>
        <button mat-raised-button color="primary" (click)="retry()">Retry</button>
      </div>

      <ng-container *ngIf="!loading && !error">
        <div class="stats-grid">
          <mat-card class="stat-card">
            <div class="card-icon"><mat-icon>folder</mat-icon></div>
            <div>
              <h3>{{ summary.totalProjects }}</h3>
              <p>Total Projects</p>
            </div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="card-icon"><mat-icon>play_circle</mat-icon></div>
            <div>
              <h3>{{ summary.activeProjects }}</h3>
              <p>Active Projects</p>
            </div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="card-icon"><mat-icon>assignment_turned_in</mat-icon></div>
            <div>
              <h3>{{ summary.completedTasks }}</h3>
              <p>Completed Tasks</p>
            </div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="card-icon"><mat-icon>pending_actions</mat-icon></div>
            <div>
              <h3>{{ summary.pendingTasks }}</h3>
              <p>Pending Tasks</p>
            </div>
          </mat-card>
          <mat-card class="stat-card full-width">
            <div class="card-icon"><mat-icon>group</mat-icon></div>
            <div>
              <h3>{{ summary.teamUtilization }}%</h3>
              <p>Team Utilization</p>
            </div>
          </mat-card>
        </div>

        <div class="charts-grid">
          <mat-card>
            <h3>Project Status</h3>
            <div class="chart-placeholder">
              <div class="bar-chart">
                <div *ngFor="let item of chartData.projectStatus" class="bar-item">
                  <span>{{ item.name }}</span>
                  <div class="bar-track"><div class="bar-fill" [style.width.%]="item.value * 12"></div></div>
                  <strong>{{ item.value }}</strong>
                </div>
              </div>
            </div>
          </mat-card>

          <mat-card>
            <h3>Task Distribution</h3>
            <div class="chart-placeholder">
              <div class="bar-chart">
                <div *ngFor="let item of chartData.taskDistribution" class="bar-item">
                  <span>{{ item.name }}</span>
                  <div class="bar-track"><div class="bar-fill accent" [style.width.%]="item.value * 2"></div></div>
                  <strong>{{ item.value }}</strong>
                </div>
              </div>
            </div>
          </mat-card>

          <mat-card>
            <h3>Resource Allocation</h3>
            <div class="chart-placeholder">
              <div class="doughnut-card">
                <div class="doughnut-center">
                  <span>{{ getAllocationTotal() }}%</span>
                </div>
              </div>
            </div>
          </mat-card>
        </div>
      </ng-container>
    </div>
  `,
  styles: [
    `.dashboard-shell { display: flex; flex-direction: column; gap: 20px; }`,
    `.dashboard-header h2 { margin: 0; }`,
    `.dashboard-header p { margin: 4px 0 0; color: var(--app-muted); }`,
    `.stats-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }`,
    `.stat-card { display: flex; align-items: center; gap: 16px; padding: 16px; background: var(--app-surface); color: var(--app-text); border: 1px solid var(--app-border); box-shadow: 0 6px 18px rgba(0,0,0,0.08); border-radius: 20px; }`,
    `.card-icon { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 12px; background: rgba(139, 164, 255, 0.12); color: var(--app-accent); }`,
    `.stat-card h3 { margin: 0; font-size: 1.4rem; }`,
    `.stat-card p { margin: 4px 0 0; color: var(--app-muted); }`,
    `.full-width { grid-column: span 3; }`,
    `.charts-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }`,
    `.chart-placeholder { min-height: 220px; display: flex; align-items: center; justify-content: center; background: var(--app-surface); border: 1px solid var(--app-border); border-radius: 20px; box-shadow: 0 6px 18px rgba(0,0,0,0.06); }`,
    `.bar-chart { width: 100%; display: flex; flex-direction: column; gap: 10px; }`,
    `.bar-item { display: grid; grid-template-columns: 90px 1fr 40px; gap: 10px; align-items: center; }`,
    `.bar-track { height: 8px; background: var(--app-surface-muted); border-radius: 999px; overflow: hidden; }`,
    `.bar-fill { height: 100%; background: linear-gradient(90deg, var(--app-accent), #5c6bc0); }`,
    `.bar-fill.accent { background: linear-gradient(90deg, #009688, #4db6ac); }`,
    `.doughnut-card { width: 140px; height: 140px; border-radius: 50%; background: conic-gradient(var(--app-accent) 0 45%, #5c6bc0 45% 70%, #009688 70% 90%, #4db6ac 90% 100%); display: grid; place-items: center; }`,
    `.doughnut-center { width: 80px; height: 80px; border-radius: 50%; background: var(--app-surface); display: grid; place-items: center; font-weight: 700; color: var(--app-text); }`,
    `.loading-state { display: flex; justify-content: center; padding: 24px; }`,
    `.error-state { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 32px; background: var(--app-surface); border: 1px solid #e53935; border-radius: 20px; text-align: center; }`,
    `.error-message { color: #e53935; margin: 0; font-weight: 500; }`,
    `@media (max-width: 960px) { .stats-grid, .charts-grid { grid-template-columns: 1fr 1fr; } .full-width { grid-column: span 2; } }`,
    `@media (max-width: 640px) { .stats-grid, .charts-grid { grid-template-columns: 1fr; } .full-width { grid-column: span 1; } }`
  ]
})
export class DashboardComponent implements OnInit, OnDestroy {
  summary: DashboardSummary = {
    totalProjects: 0,
    activeProjects: 0,
    completedTasks: 0,
    pendingTasks: 0,
    teamUtilization: 0
  };
  chartData: DashboardChartData = {
    projectStatus: [],
    taskDistribution: [],
    resourceAllocation: []
  };
  loading = true;
  error: string | null = null;
  private readonly destroy$ = new Subject<void>();

  constructor(private readonly dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    this.loading = true;
    this.error = null;
    
    this.dashboardService.dashboardView$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (payload: { summary: DashboardSummary; chartData: DashboardChartData }) => {
        const { summary, chartData } = payload;
        this.summary = summary;
        this.chartData = chartData;
        this.loading = false;
        this.error = null;
      },
      error: (err) => {
        console.error('Dashboard data loading failed:', err);
        this.loading = false;
        this.error = 'Failed to load dashboard data. Please try again.';
      }
    });

    this.dashboardService.refresh();
  }

  retry(): void {
    this.loadDashboardData();
  }

  getAllocationTotal(): number {
    return this.chartData?.resourceAllocation?.reduce((sum, item) => sum + item.value, 0) ?? 0;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
