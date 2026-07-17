import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { ResourcesService } from './resources.service';
import { ResourceAllocation } from './resource-allocation.model';

@Component({
  selector: 'app-resources',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatTableModule, MatIconModule],
  template: `
    <div class="page-shell resource-shell">
      <div class="page-header">
        <div class="page-heading">
          <span class="page-eyebrow">Capacity planning</span>
          <h2 class="page-title">Resource Allocation</h2>
          <p class="page-subtitle">Assign employees to projects and monitor utilization balance with clear visibility.</p>
        </div>
      </div>

      <div class="grid">
        <mat-card class="surface-card section-card">
          <mat-card-title>New Allocation</mat-card-title>
          <mat-card-content>
            <form [formGroup]="allocationForm" (ngSubmit)="saveAllocation()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Employee</mat-label>
                <input matInput formControlName="employee" />
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Project</mat-label>
                <input matInput formControlName="project" />
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Allocation %</mat-label>
                <input matInput type="number" min="0" max="100" formControlName="allocationPercent" />
              </mat-form-field>

              <button mat-raised-button color="primary" type="submit">Assign Resource</button>
            </form>
          </mat-card-content>
        </mat-card>

        <mat-card class="surface-card section-card">
          <mat-card-title>Utilization Overview</mat-card-title>
          <mat-card-content>
            <div class="chart-card">
              <div class="bar-row" *ngFor="let item of allocations">
                <div class="label-row">
                  <span>{{ item.employee }}</span>
                  <span>{{ item.allocationPercent }}%</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill" [style.width.%]="item.allocationPercent" [class.over]="item.allocationPercent > 80"></div>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <mat-card class="surface-card section-card">
        <mat-card-title>Allocation Summary</mat-card-title>
        <mat-card-content>
          <table mat-table [dataSource]="dataSource" class="full-width">
            <ng-container matColumnDef="employee">
              <th mat-header-cell *matHeaderCellDef>Employee</th>
              <td mat-cell *matCellDef="let item">{{ item.employee }}</td>
            </ng-container>

            <ng-container matColumnDef="project">
              <th mat-header-cell *matHeaderCellDef>Project</th>
              <td mat-cell *matCellDef="let item">{{ item.project }}</td>
            </ng-container>

            <ng-container matColumnDef="allocationPercent">
              <th mat-header-cell *matHeaderCellDef>Allocation %</th>
              <td mat-cell *matCellDef="let item">{{ item.allocationPercent }}%</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let item">
                <button mat-icon-button color="warn" (click)="deleteAllocation(item.id)"><mat-icon>delete</mat-icon></button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `.resource-shell { gap: 16px; }`,
    `.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }`,
    `.full-width { width: 100%; }`,
    `form { display: flex; flex-direction: column; gap: 4px; }`,
    `.chart-card { display: flex; flex-direction: column; gap: 10px; }`,
    `.bar-row { display: flex; flex-direction: column; gap: 6px; }`,
    `.label-row { display: flex; justify-content: space-between; font-weight: 600; }`,
    `.bar-track { width: 100%; height: 10px; background: var(--app-surface-muted); border-radius: 999px; overflow: hidden; }`,
    `.bar-fill { height: 100%; background: linear-gradient(90deg, #3f51b5, #5c6bc0); border-radius: 999px; }`,
    `.bar-fill.over { background: #dc2626; }`,
    `@media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }`
  ]
})
export class ResourcesComponent implements OnInit {
  displayedColumns = ['employee', 'project', 'allocationPercent', 'actions'];
  dataSource: any[] = [];
  allocations: ResourceAllocation[] = [];
  allocationForm: FormGroup;

  constructor(private readonly fb: FormBuilder, private readonly resourcesService: ResourcesService) {
    this.allocationForm = this.fb.group({
      employee: ['', Validators.required],
      project: ['', Validators.required],
      allocationPercent: [0, [Validators.required, Validators.min(0), Validators.max(100)]]
    });
  }

  ngOnInit(): void {
    this.loadAllocations();
  }

  loadAllocations(): void {
    this.resourcesService.getAllocations().subscribe((allocations: ResourceAllocation[]) => {
      this.allocations = allocations;
      this.dataSource = allocations;
    });
  }

  saveAllocation(): void {
    if (this.allocationForm.invalid) {
      this.allocationForm.markAllAsTouched();
      return;
    }

    const allocation = this.allocationForm.value as ResourceAllocation;
    this.resourcesService.createAllocation(allocation).subscribe(() => this.loadAllocations());
    this.allocationForm.reset({ allocationPercent: 0 });
  }

  deleteAllocation(id: number): void {
    this.resourcesService.deleteAllocation(id).subscribe(() => this.loadAllocations());
  }
}
