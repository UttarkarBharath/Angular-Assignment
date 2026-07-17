import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ApiLoaderComponent } from './core/http/api-loader.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ApiLoaderComponent],
  template: `
    <app-api-loader></app-api-loader>
    <router-outlet></router-outlet>
  `,
  styles: []
})
export class AppComponent {}
