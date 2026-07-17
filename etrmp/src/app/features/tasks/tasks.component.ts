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
import { TaskItem } from './task.model';
import { TasksService } from './tasks.service';
import { KanbanBoardComponent } from './kanban-board.component';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-tasks',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatTableModule, MatPaginatorModule, MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatDialogModule, KanbanBoardComponent],
  template: `
    <div class="page-shell tasks-shell">
      <div class="page-header">
        <div class="page-heading">
          <span class="page-eyebrow">Execution board</span>
          <h2 class="page-title">Task Management</h2>
          <p class="page-subtitle">Track assignments, due dates, and delivery progress with a more structured workflow.</p>
        </div>
        <button mat-raised-button color="primary" class="page-action" (click)="openDialog()">Create Task</button>
      </div>

      <div class="surface-card section-card">
        <div class="filters" [formGroup]="filterForm">
          <mat-form-field appearance="outline">
            <mat-label>Search</mat-label>
            <input matInput formControlName="search" placeholder="Search task or owner" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Status</mat-label>
            <mat-select formControlName="status">
              <mat-option value="">All</mat-option>
              <mat-option value="Backlog">Backlog</mat-option>
              <mat-option value="In Progress">In Progress</mat-option>
              <mat-option value="Review">Review</mat-option>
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

      <div class="surface-card section-card kanban-section">
        <app-kanban-board [tasks]="tasks" (taskMoved)="onTaskMoved($event)" (save)="saveBoard()"></app-kanban-board>
      </div>

      <div class="surface-card section-card table-card">
        <table mat-table [dataSource]="dataSource" matSort class="full-width">
          <ng-container matColumnDef="taskId">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>ID</th>
            <td mat-cell *matCellDef="let task">{{ task.taskId }}</td>
          </ng-container>

          <ng-container matColumnDef="taskName">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Task</th>
            <td mat-cell *matCellDef="let task">{{ task.taskName }}</td>
          </ng-container>

          <ng-container matColumnDef="assignedUser">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Assigned To</th>
            <td mat-cell *matCellDef="let task">{{ task.assignedUser }}</td>
          </ng-container>

          <ng-container matColumnDef="priority">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Priority</th>
            <td mat-cell *matCellDef="let task">{{ task.priority }}</td>
          </ng-container>

          <ng-container matColumnDef="dueDate">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Due Date</th>
            <td mat-cell *matCellDef="let task">{{ task.dueDate }}</td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
            <td mat-cell *matCellDef="let task">
              <span class="status-chip" [ngClass]="getStatusClass(task.status)">{{ task.status }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let task">
              <button mat-icon-button color="primary" (click)="openDialog(task)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn" (click)="deleteTask(task.taskId)"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns; trackBy: trackTask"></tr>
        </table>

        <mat-paginator [pageSizeOptions]="[5, 10, 20]" showFirstLastButtons></mat-paginator>
      </div>
    </div>
  `,
  styles: [
    `.tasks-shell { gap: 18px; color: var(--app-text); }`,
    `.page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; flex-wrap: wrap; }`,
    `.page-eyebrow { color: #F8FAFC; }`,
    `.page-title { margin: 0; font-size: 1.8rem; color: #FFFFFF; }`,
    `.page-subtitle { margin: 8px 0 0; color: #CBD5E1; max-width: 720px; line-height: 1.5; }`,
    `.page-action { flex: 0 0 auto; white-space: nowrap; }`,
    `.surface-card { background: var(--app-surface); border: 1px solid var(--app-border); border-radius: 24px; box-shadow: 0 22px 60px rgba(0, 0, 0, 0.08); padding: 20px; color: var(--app-text); }`,
    `.section-card { display: block; }`,
    `.filters { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }`,
    `.surface-card .mat-form-field { width: 100%; }`,
    `.surface-card ::ng-deep .mat-mdc-form-field-flex { background: var(--app-surface) !important; }`,
    `.surface-card ::ng-deep .mat-mdc-form-field-label { color: #94A3B8 !important; }`,
    `.surface-card ::ng-deep .mat-mdc-input-element, .surface-card ::ng-deep .mat-mdc-select-value-text, .surface-card ::ng-deep .mat-mdc-select-value { color: #FFFFFF !important; }`,
    `.surface-card ::ng-deep .mat-mdc-form-field-label { color: #94A3B8 !important; }`,
    `.surface-card input::placeholder { color: #94A3B8 !important; opacity: 1; }`,
    `.surface-card ::ng-deep .mat-sort-header-button, .surface-card ::ng-deep .mat-sort-header-button .mat-sort-header-content { color: #F8FAFC !important; }`,
    `.surface-card ::ng-deep .mat-mdc-table .mat-mdc-header-cell { color: #F8FAFC !important; }`,
    `.surface-card ::ng-deep .mat-mdc-table .mat-mdc-cell { color: #E2E8F0 !important; }`,
    `.surface-card ::ng-deep .mat-mdc-table .mat-mdc-empty-row .mat-mdc-cell { color: #94A3B8 !important; }`,
    `.table-card { padding: 12px; }`,
    `.kanban-section { padding: 14px; }`,
    `.full-width { width: 100%; }`,
    `.status-chip { display: inline-flex; padding: 4px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; }`,
    `.status-chip.in-progress { background: rgba(14, 165, 233, 0.14); color: #0284c7; }`,
    `.status-chip.backlog { background: rgba(245, 158, 11, 0.16); color: #d97706; }`,
    `.status-chip.review { background: rgba(168, 85, 247, 0.14); color: #7c3aed; }`,
    `.status-chip.completed { background: rgba(16, 185, 129, 0.14); color: #15803d; }`,
    `.mat-mdc-header-cell { color: #FFFFFF !important; }`,
    `.mat-mdc-cell { color: #E2E8F0 !important; }`,
    `.mat-mdc-table .mat-mdc-empty-row .mat-mdc-cell { color: #94A3B8 !important; }`,
    `@media (max-width: 768px) { .filters { grid-template-columns: 1fr; } }`
  ]
})
export class TasksComponent implements OnInit, OnDestroy {
  displayedColumns = ['taskId', 'taskName', 'assignedUser', 'priority', 'dueDate', 'status', 'actions'];
  dataSource = new MatTableDataSource<TaskItem>();
  tasks: TaskItem[] = [];

  filterForm: FormGroup;
  private readonly destroy$ = new Subject();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private readonly tasksService: TasksService, private readonly dialog: MatDialog, private readonly fb: FormBuilder) {
    this.filterForm = this.fb.group({
      search: [''],
      status: [''],
      priority: ['']
    });
  }

  ngOnInit(): void {
    this.tasksService.tasks$.pipe(takeUntil(this.destroy$)).subscribe((tasks: TaskItem[]) => {
      this.tasks = tasks;
      this.dataSource.data = tasks;
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.applyFilter();
    });

    this.loadTasks();
    this.filterForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => this.applyFilter());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTasks(): void {
    this.tasksService.getTasks().pipe(takeUntil(this.destroy$)).subscribe();
  }

  applyFilter(): void {
    const { search, status, priority } = this.filterForm.value;
    const term = (search || '').toLowerCase();

    this.dataSource.filter = JSON.stringify({ term, status, priority });
    this.dataSource.filterPredicate = (data: TaskItem, filter: string) => {
      const parsed = JSON.parse(filter);
      const matchesSearch = !parsed.term || `${data.taskName} ${data.assignedUser}`.toLowerCase().includes(parsed.term);
      const matchesStatus = !parsed.status || data.status === parsed.status;
      const matchesPriority = !parsed.priority || data.priority === parsed.priority;
      return matchesSearch && matchesStatus && matchesPriority;
    };
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replace(/\s+/g, '-');
  }

  openDialog(task?: TaskItem): void {
    const dialogRef = this.dialog.open(TaskDialogComponent, { data: task || null, width: '560px' });
    dialogRef.afterClosed().subscribe((result: TaskItem | undefined) => {
      if (result) {
        if (result.taskId) {
          this.tasksService.updateTask(result).subscribe(() => this.loadTasks());
        } else {
          this.tasksService.createTask(result).subscribe(() => this.loadTasks());
        }
      }
    });
  }

  deleteTask(id: number): void {
    this.tasksService.deleteTask(id).subscribe(() => this.loadTasks());
  }

  onTaskMoved(event: { task: TaskItem; status: string }): void {
    const updatedTask: TaskItem = { ...event.task, status: event.status as TaskItem['status'] };
    this.tasksService.updateTask(updatedTask).subscribe(() => this.loadTasks());
  }

  saveBoard(): void {
    this.tasksService.saveBoard(this.tasks).pipe(takeUntil(this.destroy$)).subscribe();
  }

  trackTask(index: number, task: TaskItem): number {
    return task.taskId;
  }
}

@Component({
  selector: 'app-task-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Edit Task' : 'Create Task' }}</h2>
    <form [formGroup]="form" (ngSubmit)="save()" mat-dialog-content>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Task Name</mat-label>
        <input matInput formControlName="taskName" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Description</mat-label>
        <textarea matInput formControlName="description" rows="3"></textarea>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Assigned User</mat-label>
        <input matInput formControlName="assignedUser" />
      </mat-form-field>

      <div class="row">
        <mat-form-field appearance="outline" class="half-width">
          <mat-label>Priority</mat-label>
          <mat-select formControlName="priority">
            <mat-option value="Low">Low</mat-option>
            <mat-option value="Medium">Medium</mat-option>
            <mat-option value="High">High</mat-option>
            <mat-option value="Critical">Critical</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="half-width">
          <mat-label>Status</mat-label>
          <mat-select formControlName="status">
            <mat-option value="Backlog">Backlog</mat-option>
            <mat-option value="In Progress">In Progress</mat-option>
            <mat-option value="Review">Review</mat-option>
            <mat-option value="Completed">Completed</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <div class="row">
        <mat-form-field appearance="outline" class="half-width">
          <mat-label>Due Date</mat-label>
          <input matInput type="date" formControlName="dueDate" />
        </mat-form-field>

        <mat-form-field appearance="outline" class="half-width">
          <mat-label>Estimated Hours</mat-label>
          <input matInput type="number" formControlName="estimatedHours" />
        </mat-form-field>
      </div>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Actual Hours</mat-label>
        <input matInput type="number" formControlName="actualHours" />
      </mat-form-field>
    </form>

    <div mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" (click)="save()">Save</button>
    </div>
  `,
  styles: [`.full-width { width: 100%; } .row { display: flex; gap: 12px; flex-wrap: wrap; } .half-width { flex: 1 1 220px; min-width: 220px; }`]
})
export class TaskDialogComponent {
  form: FormGroup;

  constructor(@Inject(MAT_DIALOG_DATA) public data: TaskItem | null, private readonly fb: FormBuilder, private readonly dialogRef: MatDialogRef<TaskDialogComponent>) {
    this.form = this.fb.group({
      taskId: [data?.taskId ?? null],
      taskName: [data?.taskName ?? '', Validators.required],
      description: [data?.description ?? '', Validators.required],
      assignedUser: [data?.assignedUser ?? '', Validators.required],
      priority: [data?.priority ?? 'Medium', Validators.required],
      dueDate: [data?.dueDate ?? ''],
      status: [data?.status ?? 'Backlog', Validators.required],
      estimatedHours: [data?.estimatedHours ?? 0, [Validators.required, Validators.min(0)]],
      actualHours: [data?.actualHours ?? 0, [Validators.required, Validators.min(0)]]
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.form.value as TaskItem);
  }
}
