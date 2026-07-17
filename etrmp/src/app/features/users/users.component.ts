import { ChangeDetectionStrategy, Component, OnInit, ViewChild, Inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UsersService } from './users.service';
import { User } from './user.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-users',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule, MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatDialogModule, MatProgressSpinnerModule],
  template: `
    <div class="page-shell users-shell">
      <section class="page-header modern-header">
        <div class="page-heading">
          <span class="page-eyebrow">People & access</span>
          <h2 class="page-title">User Management</h2>
          <p class="page-subtitle">Coordinate team roles, departments, and access across the organization with a clear and secure workspace.</p>
        </div>
        <button mat-raised-button color="primary" class="page-action" (click)="openDialog()">
          <mat-icon>person_add</mat-icon>
          <span>Create User</span>
        </button>
      </section>

      <section class="surface-card section-card filter-card" [formGroup]="filterForm">
        <div class="filter-card-header">
          <div>
            <h3>Find users</h3>
            <p>Search and filter your access list quickly.</p>
          </div>
        </div>
        <div class="filters">
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Search</mat-label>
            <mat-icon matPrefix class="filter-prefix-icon">search</mat-icon>
            <input matInput formControlName="search" placeholder="Search by name or email" />
          </mat-form-field>

          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Role</mat-label>
            <mat-select formControlName="role">
              <mat-option value="">All</mat-option>
              <mat-option value="Admin">Admin</mat-option>
              <mat-option value="Project Manager">Project Manager</mat-option>
              <mat-option value="Team Member">Team Member</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Status</mat-label>
            <mat-select formControlName="status">
              <mat-option value="">All</mat-option>
              <mat-option value="Active">Active</mat-option>
              <mat-option value="Inactive">Inactive</mat-option>
              <mat-option value="Pending">Pending</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </section>

      <div *ngIf="loading" class="loading-state">
        <mat-spinner diameter="36"></mat-spinner>
      </div>

      <section *ngIf="!loading" class="surface-card section-card table-card">
        <div class="table-toolbar">
          <div>
            <h3>People directory</h3>
            <p>Active access and role overview</p>
          </div>
          <div class="table-toolbar-badge">{{ dataSource.data.length }} users</div>
        </div>

        <div class="table-wrapper">
          <table mat-table [dataSource]="dataSource" matSort class="mat-elevation-z0 full-width">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
              <td mat-cell *matCellDef="let user">
                <div class="user-cell">
                  <div class="user-avatar">{{ user.name.charAt(0) }}</div>
                  <div>
                    <div class="name-text">{{ user.name }}</div>
                    <div class="sub-text">{{ user.department }}</div>
                  </div>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Email</th>
              <td mat-cell *matCellDef="let user">{{ user.email }}</td>
            </ng-container>

            <ng-container matColumnDef="role">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Role</th>
              <td mat-cell *matCellDef="let user">
                <span class="role-pill">{{ user.role }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="department">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Department</th>
              <td mat-cell *matCellDef="let user">{{ user.department }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
              <td mat-cell *matCellDef="let user">
                <span class="status-chip" [ngClass]="getStatusClass(user.status)">{{ user.status }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let user">
                <div class="action-buttons">
                  <button mat-icon-button class="icon-btn edit-btn" (click)="openDialog(user)" aria-label="Edit user">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button class="icon-btn delete-btn" (click)="deleteUser(user.id)" aria-label="Delete user">
                    <mat-icon>delete</mat-icon>
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns; trackBy: trackUser"></tr>
          </table>
        </div>

        <mat-paginator [pageSizeOptions]="[5, 10, 20]" showFirstLastButtons class="modern-paginator"></mat-paginator>
      </section>
    </div>
  `,
  styles: [
    `.users-shell { gap: 18px; max-width: 1400px; margin: 0 auto; width: 100%; }`,
    `.modern-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; padding: 20px 24px; border-radius: 16px; background: linear-gradient(135deg, var(--app-surface) 0%, rgba(63, 81, 181, 0.07) 100%); border: 1px solid var(--app-border); box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06); }`,
    `.page-heading { display: flex; flex-direction: column; gap: 4px; flex: 1 1 0; min-width: 0; }`,
    `.page-eyebrow { font-size: 0.78rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--app-accent); }`,
    `.page-action { flex: 0 0 auto; white-space: nowrap; }`,
    `.page-title { margin: 0; font-size: 1.45rem; font-weight: 700; color: var(--app-text); line-height: 1.2; }`,
    `.page-subtitle { margin: 0; color: var(--app-muted); max-width: 720px; line-height: 1.55; font-size: 0.95rem; }`,
    `.page-action { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 46px; padding: 0 18px; border-radius: 999px; font-weight: 700; box-shadow: 0 10px 24px rgba(63, 81, 181, 0.18); }`,
    `.filter-card { padding: 20px 22px; border-radius: 16px; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05); }`,
    `.filter-card-header { margin-bottom: 10px; }`,
    `.filter-card-header h3, .table-toolbar h3 { margin: 0 0 4px; font-size: 1rem; color: var(--app-text); }`,
    `.filter-card-header p, .table-toolbar p { margin: 0; color: var(--app-muted); font-size: 0.9rem; }`,
    `.filters { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; }`,
    `.filters .filter-field { flex: 1 1 220px; min-width: 220px; }`,
    `.filters .mat-mdc-form-field { width: 100%; }`,
    `.filters .mdc-text-field { min-height: 56px; border-radius: 12px; align-items: center; background: transparent; }`,
    `.filters .mdc-notched-outline__leading, .filters .mdc-notched-outline__notch, .filters .mdc-notched-outline__trailing { border-color: var(--app-border); transition: border-color 0.2s ease; }`,
    `.filters .mdc-text-field--focused .mdc-notched-outline__leading, .filters .mdc-text-field--focused .mdc-notched-outline__notch, .filters .mdc-text-field--focused .mdc-notched-outline__trailing { border-color: var(--app-accent); }`,
    `.filters .mat-mdc-form-field-subscript-wrapper { margin-top: 4px; }`,
    `.filters .mat-mdc-select-value-text, .filters input { font-size: 0.95rem; line-height: 1.4; color: var(--app-text); }`,
    `.filters .mat-mdc-form-field-icon-prefix { color: var(--app-muted); margin-right: 8px; display: inline-flex; align-items: center; }`,
    `.filters .filter-prefix-icon { font-size: 18px; width: 18px; height: 18px; }`,
    `.filters .mat-mdc-select-arrow-wrapper { color: var(--app-muted); }`,
    `.table-card { padding: 0; overflow: hidden; border-radius: 16px; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05); }`,
    `.table-toolbar { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--app-border); }`,
    `.table-toolbar-badge { padding: 7px 12px; border-radius: 999px; background: rgba(63, 81, 181, 0.1); color: var(--app-accent); font-weight: 700; font-size: 0.84rem; }`,
    `.table-wrapper { padding: 8px 12px 12px; }`,
    `.full-width { width: 100%; }`,
    `.mat-mdc-table { background: transparent; }`,
    `.mat-mdc-header-row { background: #111c31 !important; }`,
    `.mat-mdc-header-cell { font-weight: 700; color: #f8fafc !important; font-size: 0.84rem; letter-spacing: 0.03em; text-transform: uppercase; }`,
    `.mat-mdc-cell { color: var(--app-text) !important; }`,
    `.mat-mdc-cell, .mat-mdc-header-cell { padding: 12px 10px; }`,
    `.mat-mdc-row { transition: background-color 0.2s ease, transform 0.2s ease; }`,
    `.mat-mdc-row:hover { background: rgba(63, 81, 181, 0.06); transform: translateY(-1px); }`,
    `.mat-mdc-row:nth-child(even) { background: rgba(63, 81, 181, 0.03); }`,
    `.user-cell { display: flex; align-items: center; gap: 12px; min-width: 220px; }`,
    `.user-avatar { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; color: white; background: linear-gradient(135deg, var(--app-accent), #5c6bc0); flex-shrink: 0; }`,
    `.name-text { color: var(--app-text); font-weight: 600; }`,
    `.sub-text { font-size: 0.82rem; color: var(--app-muted); margin-top: 2px; }`,
    `.mat-mdc-cell .sub-text, .mat-mdc-cell .name-text { color: inherit; }`,
    `.role-pill { display: inline-flex; align-items: center; padding: 6px 10px; border-radius: 999px; background: rgba(63, 81, 181, 0.1); color: var(--app-accent); font-size: 0.8rem; font-weight: 700; }`,
    `.status-chip { display: inline-flex; align-items: center; padding: 6px 10px; border-radius: 999px; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.01em; box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.05); }`,
    `.status-chip.active { background: rgba(16, 185, 129, 0.14); color: #047857; }`,
    `.status-chip.pending { background: rgba(245, 158, 11, 0.16); color: #b45309; }`,
    `.status-chip.inactive { background: rgba(239, 68, 68, 0.14); color: #b91c1c; }`,
    `.action-buttons { display: flex; gap: 6px; justify-content: flex-end; }`,
    `.icon-btn { width: 38px; height: 38px; border-radius: 50%; transition: transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease; }`,
    `.icon-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 14px rgba(15, 23, 42, 0.12); }`,
    `.edit-btn { color: var(--app-accent); background: rgba(63, 81, 181, 0.08); }`,
    `.delete-btn { color: #dc2626; background: rgba(239, 68, 68, 0.08); }`,
    `.modern-paginator { border-top: 1px solid var(--app-border); padding: 10px 16px; background: rgba(248, 250, 252, 0.55); }`,
    `.loading-state { display: flex; justify-content: center; padding: 28px; }`,
    `@media (max-width: 900px) { .filters .filter-field { flex-basis: calc(50% - 8px); } }`,
    `@media (max-width: 768px) { .modern-header { flex-direction: column; align-items: flex-start; padding: 18px 20px; } .filters { flex-direction: column; } .filters .filter-field { flex-basis: 100%; min-width: 0; } .table-toolbar { flex-direction: column; align-items: flex-start; gap: 8px; } .mat-mdc-cell, .mat-mdc-header-cell { padding: 12px 8px; } }`,
    `::ng-deep .user-dialog-panel .mat-mdc-dialog-surface { border-radius: 20px !important; overflow: hidden; background: var(--app-surface) !important; box-shadow: 0 25px 60px rgba(15, 23, 42, 0.25) !important; }`,
    `::ng-deep .user-dialog-backdrop { background: rgba(15, 23, 42, 0.65) !important; backdrop-filter: blur(4px); }`
  ]

})
export class UsersComponent implements OnInit, OnDestroy {
  displayedColumns = ['name', 'email', 'role', 'department', 'status', 'actions'];
  dataSource = new MatTableDataSource<User>();
  loading = true;

  filterForm: FormGroup;
  private readonly destroy$ = new Subject();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private readonly usersService: UsersService, private readonly dialog: MatDialog, private readonly fb: FormBuilder) {
    this.filterForm = this.fb.group({
      search: [''],
      role: [''],
      status: ['']
    });
  }

  ngOnInit(): void {
    this.usersService.filteredUsers$.pipe(takeUntil(this.destroy$)).subscribe((users: User[]) => {
      this.dataSource.data = users;
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.loading = false;
    });

    this.loadUsers();
    this.filterForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.applyFilter();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadUsers(): void {
    this.loading = true;
    this.usersService.loadUsers().pipe(takeUntil(this.destroy$)).subscribe();
  }

  applyFilter(): void {
    const { search, role, status } = this.filterForm.value;
    this.usersService.setFilters({ search, role, status });
  }

  // openDialog(user?: User): void {
  //   const dialogRef = this.dialog.open(UserDialogComponent, {
  //     data: user || null,
  //     width: 'min(92vw, 640px)',
  //     maxWidth: '90vw',
  //     minWidth: '320px',
  //     autoFocus: true,
  //     restoreFocus: true,
  //     disableClose: false,
  //     hasBackdrop: true,
  //     panelClass: 'user-dialog-panel',
  //     backdropClass: 'user-dialog-backdrop',
  //     // position: { top: '50%', left: '50%' }
  //   });

  openDialog(user?: User): void {
  const dialogRef = this.dialog.open(UserDialogComponent, {
    data: user || null,
    width: '650px',
    maxWidth: '95vw',
    autoFocus: true,
    restoreFocus: true,
    hasBackdrop: true,
    disableClose: false,
    panelClass: 'user-dialog-panel',
    backdropClass: 'user-dialog-backdrop'
  });

  dialogRef.afterClosed().subscribe((result: User | undefined) => {
    if (result) {
      if (result.id) {
        this.usersService.updateUser(result)
          .subscribe(() => this.loadUsers());
      } else {
        this.usersService.createUser(result)
          .subscribe(() => this.loadUsers());
      }
    }
  });
}

  //   dialogRef.afterClosed().subscribe((result: User | undefined) => {
  //     if (result) {
  //       if (result.id) {
  //         this.usersService.updateUser(result).subscribe(() => this.loadUsers());
  //       } else {
  //         this.usersService.createUser(result).subscribe(() => this.loadUsers());
  //       }
  //     }
  //   });
  // }

  deleteUser(id: number): void {
    this.usersService.deleteUser(id).subscribe(() => this.loadUsers());
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'active';
      case 'pending':
        return 'pending';
      case 'inactive':
        return 'inactive';
      default:
        return 'active';
    }
  }

  trackUser(index: number, user: User): number {
    return user.id;
  }
}

@Component({
  selector: 'app-user-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <div class="dialog-header">
      <h2 mat-dialog-title>{{ data ? 'Edit User' : 'Create User' }}</h2>
      <p class="dialog-subtitle">Add the user details below to grant access to the workspace.</p>
    </div>
    <form [formGroup]="form" (ngSubmit)="save()" mat-dialog-content>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Name</mat-label>
        <input matInput formControlName="name" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Email</mat-label>
        <input matInput formControlName="email" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Role</mat-label>
        <mat-select formControlName="role">
          <mat-option value="Admin">Admin</mat-option>
          <mat-option value="Project Manager">Project Manager</mat-option>
          <mat-option value="Team Member">Team Member</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Department</mat-label>
        <input matInput formControlName="department" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Status</mat-label>
        <mat-select formControlName="status">
          <mat-option value="Active">Active</mat-option>
          <mat-option value="Inactive">Inactive</mat-option>
          <mat-option value="Pending">Pending</mat-option>
        </mat-select>
      </mat-form-field>
    </form>

    <div mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" (click)="save()">Save</button>
    </div>
  `,
  styles: [`.full-width { width: 100%; } .dialog-header { padding: 8px 24px 0; } .dialog-header h2 { margin: 0; font-size: 1.25rem; font-weight: 700; color: var(--app-text); } .dialog-subtitle { margin: 6px 0 0; color: var(--app-muted); font-size: 0.92rem; line-height: 1.45; } .mat-mdc-dialog-content { display: flex; flex-direction: column; gap: 12px; padding: 16px 24px 8px; max-height: min(72vh, 640px); overflow: auto; } .mat-mdc-dialog-actions { padding: 8px 24px 20px; gap: 8px; }`]
})
export class UserDialogComponent {
  form: FormGroup;

  constructor(@Inject(MAT_DIALOG_DATA) public data: User | null, private readonly fb: FormBuilder, private readonly dialogRef: MatDialogRef<UserDialogComponent>) {
    this.form = this.fb.group({
      id: [data?.id ?? null],
      name: [data?.name ?? '', Validators.required],
      email: [data?.email ?? '', [Validators.required, Validators.email]],
      role: [data?.role ?? 'Team Member', Validators.required],
      department: [data?.department ?? '', Validators.required],
      status: [data?.status ?? 'Active', Validators.required]
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.form.value as User);
  }
}
