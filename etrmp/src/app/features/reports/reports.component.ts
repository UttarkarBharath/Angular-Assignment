import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTabsModule } from '@angular/material/tabs';
import { ReportItem } from './report.model';
import { ReportsService } from './reports.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatDatepickerModule, MatFormFieldModule, MatIconModule, MatInputModule, MatNativeDateModule, MatButtonModule, MatTabsModule],
  template: `
    <div class="page-shell reports-shell">
      <section class="page-header modern-header">
        <div class="page-heading">
          <span class="page-eyebrow">Analytics & exports</span>
          <h2 class="page-title">Reports Center</h2>
          <p class="page-subtitle">Monitor delivery performance, workforce utilization, and portfolio health from one executive view.</p>
        </div>
        <div class="header-pill">
          <mat-icon>insights</mat-icon>
          <span>Updated 8 mins ago</span>
        </div>
      </section>

      <mat-card class="surface-card filters-card">
        <div class="filter-card-header">
          <div>
            <h3>Report filters</h3>
            <p>Refine the reporting window and export the latest portfolio snapshot.</p>
          </div>
        </div>
        <form [formGroup]="filterForm" class="filters">
          <mat-form-field appearance="outline" class="report-field" floatLabel="always">
            <mat-label>Start Date</mat-label>
            <input matInput [matDatepicker]="startPicker" formControlName="startDate" />
            <mat-datepicker-toggle matSuffix [for]="startPicker"></mat-datepicker-toggle>
            <mat-datepicker #startPicker></mat-datepicker>
          </mat-form-field>

          <mat-form-field appearance="outline" class="report-field" floatLabel="always">
            <mat-label>End Date</mat-label>
            <input matInput [matDatepicker]="endPicker" formControlName="endDate" />
            <mat-datepicker-toggle matSuffix [for]="endPicker"></mat-datepicker-toggle>
            <mat-datepicker #endPicker></mat-datepicker>
          </mat-form-field>

          <div class="filter-actions">
            <button mat-raised-button color="primary" (click)="applyFilters()">Apply Filters</button>
            <button mat-stroked-button color="primary" (click)="exportCsv()">Export CSV</button>
            <button mat-stroked-button color="accent" (click)="exportPdf()">Export PDF</button>
          </div>
        </form>
      </mat-card>

      <section class="stats-grid">
        <mat-card class="surface-card stat-card stat-card-blue">
          <div class="stat-icon"><mat-icon>folder_open</mat-icon></div>
          <div class="stat-content">
            <p class="stat-label">Active Projects</p>
            <h3>18</h3>
            <span class="stat-trend positive">6% above target</span>
          </div>
        </mat-card>

        <mat-card class="surface-card stat-card stat-card-green">
          <div class="stat-icon"><mat-icon>task_alt</mat-icon></div>
          <div class="stat-content">
            <p class="stat-label">Completed Projects</p>
            <h3>12</h3>
            <span class="stat-trend positive">97% on target</span>
          </div>
        </mat-card>

        <mat-card class="surface-card stat-card stat-card-amber">
          <div class="stat-icon"><mat-icon>payments</mat-icon></div>
          <div class="stat-content">
            <p class="stat-label">Budget Utilized</p>
            <h3>$84K</h3>
            <span class="stat-trend">72% of approved run-rate</span>
          </div>
        </mat-card>

        <mat-card class="surface-card stat-card stat-card-purple">
          <div class="stat-icon"><mat-icon>group</mat-icon></div>
          <div class="stat-content">
            <p class="stat-label">Resource Utilization</p>
            <h3>86%</h3>
            <span class="stat-trend">Balanced across teams</span>
          </div>
        </mat-card>
      </section>

      <mat-card class="surface-card insights-card">
        <div class="section-heading">
          <div>
            <h3>Portfolio insights</h3>
            <p>Executive snapshots across project health, execution velocity, and utilization.</p>
          </div>
        </div>

        <div class="analytics-panels">
          <mat-card class="analytics-card analytics-card-primary">
            <div class="analytics-card-head">
              <div>
                <p class="analytics-kicker">Delivery health</p>
                <h4>Execution momentum</h4>
              </div>
              <span class="trend-chip">+14%</span>
            </div>

            <div class="progress-list">
              <div class="progress-item" *ngFor="let item of deliveryHealth">
                <div class="progress-meta">
                  <span>{{ item.label }}</span>
                  <strong>{{ item.value }}%</strong>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" [style.width.%]="item.value"></div>
                </div>
                <p>{{ item.detail }}</p>
              </div>
            </div>
          </mat-card>

          <mat-card class="analytics-card analytics-card-secondary">
            <div class="analytics-card-head">
              <div>
                <p class="analytics-kicker">Focus areas</p>
                <h4>Next priorities</h4>
              </div>
            </div>

            <ul class="insight-list">
              <li *ngFor="let item of focusAreas">
                <span class="insight-dot"></span>
                <div>
                  <strong>{{ item.label }}</strong>
                  <p>{{ item.detail }}</p>
                </div>
              </li>
            </ul>
          </mat-card>
        </div>

        <mat-tab-group class="report-tabs" animationDuration="250ms">
          <mat-tab label="Project Summary">
            <div class="card-grid">
              <mat-card *ngFor="let item of projectSummary" class="surface-card report-card">
                <div class="report-card-head">
                  <span class="report-card-label">{{ item.title }}</span>
                  <mat-icon>trending_up</mat-icon>
                </div>
                <h3>{{ item.value }}</h3>
                <p>{{ item.detail }}</p>
              </mat-card>
            </div>
          </mat-tab>

          <mat-tab label="Task Completion">
            <div class="card-grid">
              <mat-card *ngFor="let item of taskCompletion" class="surface-card report-card">
                <div class="report-card-head">
                  <span class="report-card-label">{{ item.title }}</span>
                  <mat-icon>insights</mat-icon>
                </div>
                <h3>{{ item.value }}</h3>
                <p>{{ item.detail }}</p>
              </mat-card>
            </div>
          </mat-tab>

          <mat-tab label="Resource Utilization">
            <div class="card-grid">
              <mat-card *ngFor="let item of resourceUtilization" class="surface-card report-card">
                <div class="report-card-head">
                  <span class="report-card-label">{{ item.title }}</span>
                  <mat-icon>bar_chart</mat-icon>
                </div>
                <h3>{{ item.value }}</h3>
                <p>{{ item.detail }}</p>
              </mat-card>
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-card>
    </div>
  `,
  styles: [
    `.reports-shell { display: flex; flex-direction: column; gap: 20px; flex: 1 1 auto; min-height: 100%; width: 100%; box-sizing: border-box; overflow-x: hidden; }`,
    `.modern-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 24px 28px; border-radius: 24px; background: linear-gradient(135deg, rgba(63, 81, 181, 0.12), rgba(255, 255, 255, 0.96)); border: 1px solid rgba(63, 81, 181, 0.16); box-shadow: 0 18px 44px rgba(15, 23, 42, 0.06); }`,
    `.page-heading { display: flex; flex-direction: column; gap: 6px; }`,
    `.page-eyebrow { font-size: 0.78rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--app-accent); }`,
    `.page-title { margin: 0; font-size: clamp(1.35rem, 2vw, 1.8rem); font-weight: 700; color: var(--app-text); line-height: 1.2; }`,
    `.page-subtitle { margin: 0; color: #334155; max-width: 720px; line-height: 1.6; font-size: 0.96rem; }`,
    `.header-pill { display: inline-flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 999px; background: rgba(255, 255, 255, 0.92); color: #334155; font-weight: 600; border: 1px solid rgba(63, 81, 181, 0.16); box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04); }`,
    `.header-pill .mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--app-accent); }`,
    `.filters-card, .insights-card { border-radius: 22px; padding: 22px 24px; box-shadow: 0 14px 36px rgba(15, 23, 42, 0.06); border: 1px solid rgba(226, 232, 240, 0.9); background: linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,250,252,0.97)); }`,
    `.filter-card-header { margin-bottom: 16px; }`,
    `.filter-card-header h3, .section-heading h3 { margin: 0 0 6px; font-size: 1.02rem; color: var(--app-text); }`,
    `.filter-card-header p, .section-heading p { margin: 0; color: #64748b; font-size: 0.92rem; line-height: 1.5; }`,
    `.section-heading { display: flex; justify-content: space-between; align-items: flex-start; }`,
    `.filters { display: flex; flex-wrap: wrap; gap: 14px; align-items: flex-end; }`,
    `.report-field { flex: 1 1 220px; min-width: min(220px, 100%); }`,
    `.report-field ::ng-deep .mat-mdc-text-field-wrapper { background-color: var(--app-surface); border-radius: 14px; }`,
    `.report-field ::ng-deep .mat-mdc-form-field-infix { min-height: 48px; }`,
    `.report-field ::ng-deep .mdc-notched-outline__leading, .report-field ::ng-deep .mdc-notched-outline__notch, .report-field ::ng-deep .mdc-notched-outline__trailing { border-color: var(--app-border); transition: border-color 0.2s ease; }`,
    `.report-field ::ng-deep .mdc-text-field--focused .mdc-notched-outline__leading, .report-field ::ng-deep .mdc-text-field--focused .mdc-notched-outline__notch, .report-field ::ng-deep .mdc-text-field--focused .mdc-notched-outline__trailing { border-color: var(--app-accent); }`,
    `.report-field ::ng-deep .mat-mdc-form-field-label { color: var(--app-text); }`,
    `.report-field ::ng-deep .mat-mdc-form-field.mat-focused .mat-mdc-form-field-label { color: var(--app-accent); }`,
    `.report-field ::ng-deep input { color: var(--app-text); }`,
    `.report-field ::ng-deep .mat-mdc-input-element { color: var(--app-text); }`,
    `.report-field ::ng-deep .mat-mdc-form-field-flex { background-color: var(--app-surface); }`,
    `.filters .mat-mdc-form-field { width: 100%; }`,
    `.filter-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-left: auto; align-items: center; }`,
    `.filter-actions button { min-width: 128px; border-radius: 999px; font-weight: 600; }`,
    `.stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }`,
    `.stat-card { display: flex; align-items: center; gap: 14px; padding: 20px; border-radius: 20px; min-height: 132px; transition: transform 0.2s ease, box-shadow 0.2s ease; box-shadow: 0 12px 30px rgba(15, 23, 42, 0.05); border: 1px solid rgba(226, 232, 240, 0.9); }`,
    `.stat-card:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(15, 23, 42, 0.08); }`,
    `.stat-card-blue { background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); }`,
    `.stat-card-green { background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); }`,
    `.stat-card-amber { background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); }`,
    `.stat-card-purple { background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%); }`,
    `.stat-icon { display: grid; place-items: center; width: 50px; height: 50px; border-radius: 15px; background: rgba(255, 255, 255, 0.8); color: var(--app-accent); flex-shrink: 0; }`,
    `.stat-content { display: flex; flex-direction: column; gap: 3px; min-width: 0; }`,
    `.stat-label { margin: 0; color: #334155; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 700; }`,
    `.stat-card h3 { margin: 0; font-size: 1.45rem; color: #0f172a; font-weight: 700; }`,
    `.stat-trend { font-size: 0.84rem; color: #475569; font-weight: 600; }`,
    `.stat-trend.positive { color: #047857; }`,
    `.analytics-panels { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 16px; margin-top: 18px; }`,
    `.analytics-card { border-radius: 18px; padding: 18px; border: 1px solid rgba(226, 232, 240, 0.9); box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05); }`,
    `.analytics-card-primary { background: linear-gradient(135deg, #f8fbff 0%, #eef4ff 100%); }`,
    `.analytics-card-secondary { background: linear-gradient(135deg, #fcfdff 0%, #f4f7fb 100%); }`,
    `.analytics-card-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }`,
    `.analytics-kicker { margin: 0 0 4px; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--app-accent); }`,
    `.analytics-card h4 { margin: 0; color: #0f172a; font-size: 1rem; }`,
    `.trend-chip { display: inline-flex; align-items: center; padding: 6px 10px; border-radius: 999px; background: rgba(4, 120, 87, 0.12); color: #047857; font-size: 0.8rem; font-weight: 700; }`,
    `.progress-list { display: flex; flex-direction: column; gap: 12px; }`,
    `.progress-item { display: flex; flex-direction: column; gap: 6px; }`,
    `.progress-meta { display: flex; justify-content: space-between; align-items: center; color: #334155; font-size: 0.92rem; }`,
    `.progress-track { width: 100%; height: 8px; border-radius: 999px; background: rgba(148, 163, 184, 0.24); overflow: hidden; }`,
    `.progress-fill { height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--app-accent), #5b7cff); }`,
    `.progress-item p { margin: 0; color: #64748b; font-size: 0.84rem; }`,
    `.insight-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px; }`,
    `.insight-list li { display: flex; gap: 10px; align-items: flex-start; padding: 10px 0; border-top: 1px solid rgba(148, 163, 184, 0.2); }`,
    `.insight-list li:first-child { border-top: 0; padding-top: 0; }`,
    `.insight-dot { display: inline-block; width: 10px; height: 10px; margin-top: 6px; border-radius: 50%; background: var(--app-accent); box-shadow: 0 0 0 4px rgba(63, 81, 181, 0.16); flex-shrink: 0; }`,
    `.insight-list strong { display: block; color: #0f172a; margin-bottom: 2px; }`,
    `.insight-list p { margin: 0; color: #64748b; font-size: 0.9rem; line-height: 1.45; }`,
    `.card-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; margin-top: 16px; }`,
    `.report-card { border-radius: 18px; padding: 18px; border: 1px solid rgba(226, 232, 240, 0.9); background: linear-gradient(180deg, rgba(255,255,255,0.96), rgba(248,250,252,0.96)); transition: transform 0.2s ease, box-shadow 0.2s ease; box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05); }`,
    `.report-card:hover { transform: translateY(-2px); box-shadow: 0 14px 34px rgba(15, 23, 42, 0.08); }`,
    `.report-card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }`,
    `.report-card-label { font-size: 0.8rem; font-weight: 700; color: var(--app-accent); text-transform: uppercase; letter-spacing: 0.08em; }`,
    `.report-card .mat-icon { color: #64748b; }`,
    `.report-card h3 { margin: 0 0 6px; color: #0f172a; font-size: 1.2rem; font-weight: 700; }`,
    `.report-card p { margin: 0; color: #475569; line-height: 1.5; }`,
    `.report-tabs { margin-top: 12px; width: 100%; }`,
    `.report-tabs ::ng-deep .mat-mdc-tab-header { border-bottom: 1px solid rgba(148, 163, 184, 0.3); margin-bottom: 12px; }`,
    `.report-tabs ::ng-deep .mat-mdc-tab-labels { gap: 8px; }`,
    `.report-tabs ::ng-deep .mat-mdc-tab { min-width: 0; border-radius: 999px; padding: 0 16px; color: #64748b; transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease; }`,
    `.report-tabs ::ng-deep .mat-mdc-tab:hover { background: rgba(63, 81, 181, 0.06); color: var(--app-accent); }`,
    `.report-tabs ::ng-deep .mat-mdc-tab.mdc-tab--active { color: var(--app-accent); background: linear-gradient(135deg, rgba(63, 81, 181, 0.14), rgba(63, 81, 181, 0.06)); box-shadow: inset 0 0 0 1px rgba(63, 81, 181, 0.16); }`,
    `.report-tabs ::ng-deep .mdc-tab-indicator__content--underline { display: none; }`,
    `.report-tabs ::ng-deep .mdc-tab__text-label { font-weight: 600; }`,
    `.report-tabs ::ng-deep .mat-mdc-tab-body-wrapper { margin-top: 6px; }`,
    `@media (max-width: 1024px) { .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .analytics-panels { grid-template-columns: 1fr; } .card-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }`,
    `@media (max-width: 768px) { .modern-header { flex-direction: column; align-items: flex-start; } .filters { flex-direction: column; align-items: stretch; } .report-field { width: 100%; } .filter-actions { margin-left: 0; width: 100%; } .filter-actions button { flex: 1 1 0; } .stats-grid, .card-grid { grid-template-columns: 1fr; } }`
  ]
})
export class ReportsComponent implements OnInit {
  projectSummary: ReportItem[] = [];
  taskCompletion: ReportItem[] = [];
  resourceUtilization: ReportItem[] = [];
  deliveryHealth = [
    { label: 'On-track delivery', value: 82, detail: 'Projects staying within planned milestones' },
    { label: 'Budget discipline', value: 76, detail: 'Spend is staying within approved thresholds' },
    { label: 'Resource readiness', value: 88, detail: 'Team capacity is aligned with current demand' }
  ];
  focusAreas = [
    { label: 'Backlog normalization', detail: 'Clear six high-impact workstreams for next sprint.' },
    { label: 'Capacity planning', detail: 'Rebalance assignments before the next release wave.' },
    { label: 'Executive reporting', detail: 'Publish the monthly portfolio summary ahead of review.' }
  ];
  filterForm: FormGroup;

  constructor(private readonly reportsService: ReportsService, private readonly fb: FormBuilder) {
    this.filterForm = this.fb.group({
      startDate: [''],
      endDate: ['']
    });
  }

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.projectSummary = this.reportsService.getProjectSummary();
    this.taskCompletion = this.reportsService.getTaskCompletion();
    this.resourceUtilization = this.reportsService.getResourceUtilization();
  }

  applyFilters(): void {
    this.loadReports();
  }

  exportCsv(): void {
    const rows = [
      ['Report Type', 'Metric', 'Detail'],
      ...this.projectSummary.map((item) => ['Project Summary', item.title, item.detail]),
      ...this.taskCompletion.map((item) => ['Task Completion', item.title, item.detail]),
      ...this.resourceUtilization.map((item) => ['Resource Utilization', item.title, item.detail])
    ];

    const csvContent = rows.map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'reports.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  exportPdf(): void {
    const content = [
      'ETRMP Reports',
      '',
      ...this.projectSummary.map((item) => `${item.title}: ${item.value} - ${item.detail}`),
      ...this.taskCompletion.map((item) => `${item.title}: ${item.value} - ${item.detail}`),
      ...this.resourceUtilization.map((item) => `${item.title}: ${item.value} - ${item.detail}`)
    ];

    const blob = new Blob([content.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'reports.pdf';
    link.click();
    URL.revokeObjectURL(url);
  }
}
