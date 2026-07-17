import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProjectsService } from './projects.service';
import { Project } from './project.model';
import { Subject, takeUntil } from 'rxjs';
import { ProjectDetailsResolution } from './project-details.resolver';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="details-shell" *ngIf="!loading && project; else loading">
      <button mat-stroked-button routerLink="/projects"><mat-icon>arrow_back</mat-icon> Back to Projects</button>

      <mat-card class="hero-card">
        <mat-card-title>{{ project.projectName }}</mat-card-title>
        <mat-card-subtitle>{{ project.projectCode }}</mat-card-subtitle>
        <mat-card-content>
          <p>{{ project.description }}</p>
          <div class="meta-grid">
            <div><strong>Manager</strong><br />{{ project.manager }}</div>
            <div><strong>Dates</strong><br />{{ project.startDate }} to {{ project.endDate }}</div>
            <div><strong>Status</strong><br />{{ project.status }}</div>
            <div><strong>Priority</strong><br />{{ project.priority }}</div>
            <div><strong>Budget</strong><br />{{ project.budget | currency }}</div>
            <div><strong>Progress</strong><br />{{ project.progress }}%</div>
          </div>
          <div class="progress-section">
            <div class="progress-bar"><div [style.width.%]="project.progress"></div></div>
            <span>{{ project.progress }}% complete</span>
          </div>
        </mat-card-content>
      </mat-card>
    </div>

    <ng-template #loading>
      <div class="loading-state">
        <mat-spinner diameter="36"></mat-spinner>
        <p *ngIf="error">{{ error }}</p>
        <p *ngIf="!error">Loading project details...</p>
      </div>
    </ng-template>
  `,
  styles: [
    `.details-shell { display: flex; flex-direction: column; gap: 16px; }`,
    `.hero-card { padding: 8px; }`,
    `.meta-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 16px; }`,
    `.progress-section { margin-top: 20px; display: flex; flex-direction: column; gap: 8px; }`,
    `.loading-state { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 24px; }`,
    `.progress-bar { width: 100%; height: 10px; background: #e5e7eb; border-radius: 999px; overflow: hidden; }`,
    `.progress-bar > div { height: 100%; background: linear-gradient(90deg, #2563eb, #4f46e5); }`,
    `@media (max-width: 768px) { .meta-grid { grid-template-columns: 1fr; } }`
  ]
})
export class ProjectDetailsComponent implements OnInit, OnDestroy {
  project: Project | undefined;
  loading = true;
  error: string | null = null;
  private readonly destroy$ = new Subject();

  constructor(private readonly route: ActivatedRoute, private readonly projectsService: ProjectsService) {}

  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroy$)).subscribe((data: { projectData: ProjectDetailsResolution }) => {
      this.loading = data.projectData.loading;
      this.error = data.projectData.error;
      this.project = data.projectData.project ?? undefined;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
