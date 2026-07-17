import { ChangeDetectionStrategy, Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { Project } from './project.model';
import { ProjectsService } from './projects.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-projects',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatTableModule, MatPaginatorModule, MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatDialogModule],
  template: `
    <div class="page-shell projects-shell">
      <div class="page-header">
        <div class="page-heading">
          <span class="page-eyebrow">Delivery workspace</span>
          <h2 class="page-title">Project Management</h2>
          <p class="page-subtitle">Track delivery, budget, and team progress with a more structured view.</p>
        </div>
        <button mat-raised-button color="primary" class="page-action" (click)="openDialog()">Create Project</button>
      </div>

      <div class="surface-card section-card">
        <div class="filters" [formGroup]="filterForm">
          <mat-form-field appearance="outline">
            <mat-label>Search</mat-label>
            <input matInput formControlName="search" placeholder="Search by project or code" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Status</mat-label>
            <mat-select formControlName="status">
              <mat-option value="">All</mat-option>
              <mat-option value="Planning">Planning</mat-option>
              <mat-option value="In Progress">In Progress</mat-option>
              <mat-option value="On Hold">On Hold</mat-option>
              <mat-option value="Completed">Completed</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Priority</mat-label>
            <mat-select formControlName="priority">
              <mat-option value="">All</mat-option>
              <mat-option value="Low">Low</mat-option>
              <mat-option value="Medium">Medium</mat-option>
              <mat-option value="High">High</mat-option>
              <mat-option value="Critical">Critical</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      <div class="surface-card section-card table-card">
        <table mat-table [dataSource]="dataSource" matSort class="full-width">
          <ng-container matColumnDef="projectName">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Project</th>
            <td mat-cell *matCellDef="let project">
              <a class="link" (click)="viewDetails(project)">{{ project.projectName }}</a>
            </td>
          </ng-container>

          <ng-container matColumnDef="projectCode">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Code</th>
            <td mat-cell *matCellDef="let project">{{ project.projectCode }}</td>
          </ng-container>

          <ng-container matColumnDef="manager">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Manager</th>
            <td mat-cell *matCellDef="let project">{{ project.manager }}</td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
            <td mat-cell *matCellDef="let project">
              <span class="status-chip" [ngClass]="getStatusClass(project.status)">{{ project.status }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="priority">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Priority</th>
            <td mat-cell *matCellDef="let project">{{ project.priority }}</td>
          </ng-container>

          <ng-container matColumnDef="progress">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Progress</th>
            <td mat-cell *matCellDef="let project">{{ project.progress }}%</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let project">
              <button mat-icon-button color="primary" (click)="openDialog(project)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn" (click)="deleteProject(project.id)"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns; trackBy: trackProject"></tr>
        </table>

        <mat-paginator [pageSizeOptions]="[5, 10, 20]" showFirstLastButtons></mat-paginator>
      </div>
    </div>
  `,
  styles: [
    `.projects-shell { gap: 16px; }`,
    `.filters { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }`,
    `.table-card { padding: 12px; }`,
    `.full-width { width: 100%; }`,
    `.link { color: var(--app-accent); cursor: pointer; font-weight: 600; }`,
    `.status-chip { display: inline-flex; padding: 4px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; }`,
    `.status-chip.in-progress { background: #dbeafe; color: #1d4ed8; }`,
    `.status-chip.planning { background: #fef3c7; color: #92400e; }`,
    `.status-chip.on-hold { background: #fee2e2; color: #b91c1c; }`,
    `.status-chip.completed { background: #dcfce7; color: #166534; }`,
    `@media (max-width: 768px) { .filters { grid-template-columns: 1fr; } }`
  ]
})
export class ProjectsComponent implements OnInit, OnDestroy {
  displayedColumns = ['projectName', 'projectCode', 'manager', 'status', 'priority', 'progress', 'actions'];
  dataSource = new MatTableDataSource<Project>();

  filterForm: FormGroup;
  private readonly destroy$ = new Subject();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private readonly projectsService: ProjectsService, private readonly dialog: MatDialog, private readonly fb: FormBuilder, private readonly router: Router) {
    this.filterForm = this.fb.group({
      search: [''],
      status: [''],
      priority: ['']
    });
  }

  ngOnInit(): void {
    this.projectsService.projects$.pipe(takeUntil(this.destroy$)).subscribe((projects: Project[]) => {
      this.dataSource.data = projects;
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.applyFilter();
    });

    this.loadProjects();
    this.filterForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => this.applyFilter());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProjects(): void {
    this.projectsService.getProjects().pipe(takeUntil(this.destroy$)).subscribe();
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replace(/\s+/g, '-');
  }

  applyFilter(): void {
    const { search, status, priority } = this.filterForm.value;
    const term = (search || '').toLowerCase();

    this.dataSource.filter = JSON.stringify({ term, status, priority });
    this.dataSource.filterPredicate = (data: Project, filter: string) => {
      const parsed = JSON.parse(filter);
      const matchesSearch = !parsed.term || `${data.projectName} ${data.projectCode}`.toLowerCase().includes(parsed.term);
      const matchesStatus = !parsed.status || data.status === parsed.status;
      const matchesPriority = !parsed.priority || data.priority === parsed.priority;
      return matchesSearch && matchesStatus && matchesPriority;
    };
  }

  openDialog(project?: Project): void {
    const dialogRef = this.dialog.open(ProjectDialogComponent, { data: project || null, width: '560px' });
    dialogRef.afterClosed().subscribe((result: Project | undefined) => {
      if (result) {
        if (result.id) {
          this.projectsService.updateProject(result).subscribe(() => this.loadProjects());
        } else {
          this.projectsService.createProject(result).subscribe(() => this.loadProjects());
        }
      }
    });
  }

  deleteProject(id: number): void {
    this.projectsService.deleteProject(id).subscribe(() => this.loadProjects());
  }

  trackProject(index: number, project: Project): number {
    return project.id;
  }

  viewDetails(project: Project): void {
    this.projectsService.selectProject(project.id);
    this.router.navigate(['/projects', project.id]);
  }
}

@Component({
  selector: 'app-project-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Edit Project' : 'Create Project' }}</h2>
    <form [formGroup]="form" (ngSubmit)="save()" mat-dialog-content>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Project Name</mat-label>
        <input matInput formControlName="projectName" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Project Code</mat-label>
        <input matInput formControlName="projectCode" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Description</mat-label>
        <textarea matInput formControlName="description" rows="3"></textarea>
      </mat-form-field>

      <div class="row">
        <mat-form-field appearance="outline" class="half-width">
          <mat-label>Start Date</mat-label>
          <input matInput type="date" formControlName="startDate" />
        </mat-form-field>

        <mat-form-field appearance="outline" class="half-width">
          <mat-label>End Date</mat-label>
          <input matInput type="date" formControlName="endDate" />
        </mat-form-field>
      </div>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Manager</mat-label>
        <input matInput formControlName="manager" />
      </mat-form-field>

      <div class="row">
        <mat-form-field appearance="outline" class="half-width">
          <mat-label>Status</mat-label>
          <mat-select formControlName="status">
            <mat-option value="Planning">Planning</mat-option>
            <mat-option value="In Progress">In Progress</mat-option>
            <mat-option value="On Hold">On Hold</mat-option>
            <mat-option value="Completed">Completed</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="half-width">
          <mat-label>Priority</mat-label>
          <mat-select formControlName="priority">
            <mat-option value="Low">Low</mat-option>
            <mat-option value="Medium">Medium</mat-option>
            <mat-option value="High">High</mat-option>
            <mat-option value="Critical">Critical</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Budget</mat-label>
        <input matInput type="number" formControlName="budget" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Progress (%)</mat-label>
        <input matInput type="number" min="0" max="100" formControlName="progress" />
      </mat-form-field>
    </form>

    <div mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" (click)="save()">Save</button>
    </div>
  `,
  styles: [`.full-width { width: 100%; } .row { display: flex; gap: 12px; flex-wrap: wrap; } .half-width { flex: 1 1 220px; min-width: 220px; }`]
})
export class ProjectDialogComponent {
  form: FormGroup;

  constructor(@Inject(MAT_DIALOG_DATA) public data: Project | null, private readonly fb: FormBuilder, private readonly dialogRef: MatDialogRef<ProjectDialogComponent>) {
    this.form = this.fb.group({
      id: [data?.id ?? null],
      projectName: [data?.projectName ?? '', Validators.required],
      projectCode: [data?.projectCode ?? '', Validators.required],
      description: [data?.description ?? '', Validators.required],
      startDate: [data?.startDate ?? ''],
      endDate: [data?.endDate ?? ''],
      manager: [data?.manager ?? '', Validators.required],
      status: [data?.status ?? 'Planning', Validators.required],
      priority: [data?.priority ?? 'Medium', Validators.required],
      budget: [data?.budget ?? 0, [Validators.required, Validators.min(0)]],
      progress: [data?.progress ?? 0, [Validators.required, Validators.min(0), Validators.max(100)]]
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.form.value as Project);
  }
}
