import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from './loading.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-api-loader',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule],
  template: `
    <div class="loader" *ngIf="loadingService.loading$ | async">
      <mat-spinner diameter="36"></mat-spinner>
    </div>
  `,
  styles: [`.loader { position: fixed; inset: 0; background: rgba(255,255,255,0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; }`]
})
export class ApiLoaderComponent {
  constructor(public readonly loadingService: LoadingService) {}
}
