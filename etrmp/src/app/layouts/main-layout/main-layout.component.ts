import { ChangeDetectionStrategy, Component, inject, OnDestroy } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ThemeToggleComponent } from '../../core/theme/theme-toggle.component';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatMenuModule } from '@angular/material/menu';
import { NgFor, NgIf } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../core/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgFor, NgIf, MatToolbarModule, MatListModule, MatIconModule, MatButtonModule, MatDividerModule, MatMenuModule, ThemeToggleComponent],
  template: `
    <div class="layout-shell">
      <aside class="app-sidenav" [class.collapsed]="!isMobile && isCollapsed" [class.mobile]="isMobile" [class.mobile-open]="isMobile && sidenavOpened">
        <div class="brand">
          <div class="brand-mark">ET</div>
          <div class="brand-copy" *ngIf="!isCollapsed || isMobile">
            <h3>ETRMP</h3>
            <p>Enterprise Portal</p>
          </div>
        </div>

        <div class="sidebar-actions" *ngIf="!isMobile">
          <button mat-icon-button class="collapse-toggle" (click)="toggleCollapse()" aria-label="Toggle sidebar">
            <mat-icon>{{ isCollapsed ? 'chevron_right' : 'chevron_left' }}</mat-icon>
          </button>
        </div>

        <mat-nav-list class="menu-list">
          <a mat-list-item *ngFor="let item of visibleMenuItems; trackBy: trackMenuItem" class="menu-item" [routerLink]="item.route" routerLinkActive="active-link" [routerLinkActiveOptions]="{ exact: item.route === '/' }" (click)="closeSidenavIfNeeded()">
            <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
            <span class="menu-label" *ngIf="!isCollapsed || isMobile">{{ item.label }}</span>
          </a>
        </mat-nav-list>

        <div class="sidenav-footer">
          <a mat-list-item class="logout-link" href="#" (click)="$event.preventDefault(); logout();">
            <mat-icon matListItemIcon>logout</mat-icon>
            <span class="menu-label" *ngIf="!isCollapsed || isMobile">Logout</span>
          </a>
        </div>
      </aside>

      <div class="layout-main">
        <mat-toolbar class="app-toolbar">
          <button mat-icon-button class="toolbar-icon" (click)="toggleSidenav()" aria-label="Toggle navigation">
            <mat-icon>{{ isMobile ? 'menu' : (isCollapsed ? 'menu_open' : 'menu') }}</mat-icon>
          </button>

          <div class="toolbar-brand">
            <span class="toolbar-title">Enterprise Task & Resource Management Portal</span>
            <span class="toolbar-subtitle">Operations Center</span>
          </div>

          <span class="toolbar-spacer"></span>

          <div class="toolbar-actions">
            <app-theme-toggle></app-theme-toggle>
            <button mat-icon-button class="toolbar-icon" aria-label="Notifications">
              <mat-icon>notifications</mat-icon>
            </button>
            <button mat-button [matMenuTriggerFor]="userMenu" class="profile-button" aria-label="Open profile menu">
              <span class="avatar">AD</span>
              <span class="profile-text" *ngIf="!isMobile">Admin</span>
              <mat-icon>expand_more</mat-icon>
            </button>
            <mat-menu #userMenu="matMenu" xPosition="before" yPosition="below" overlapTrigger="false" class="profile-dropdown-menu">
              <button mat-menu-item>
                <mat-icon>person</mat-icon>
                <span>Profile</span>
              </button>
              <button mat-menu-item>
                <mat-icon>settings</mat-icon>
                <span>Settings</span>
              </button>
              <button mat-menu-item (click)="logout()">
                <mat-icon>logout</mat-icon>
                <span>Logout</span>
              </button>
            </mat-menu>
          </div>
        </mat-toolbar>

        <main class="content-area">
          <router-outlet></router-outlet>
        </main>

        <footer class="app-footer">
          <span>© 2026 ETRMP</span>
          <span>All rights reserved</span>
        </footer>
      </div>
    </div>
  `,
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent implements OnDestroy {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject();

  isMobile = false;
  sidenavOpened = true;
  isCollapsed = false;

  get visibleMenuItems() {
    const role = this.authService.getCurrentUser()?.role;
    return this.menuItems.filter((item) => !role || item.allowedRoles.includes(role));
  }

  readonly menuItems = [
    { label: 'Dashboard', icon: 'dashboard', route: '/', allowedRoles: ['Admin', 'Project Manager', 'Team Member'] },
    { label: 'Users', icon: 'group', route: '/users', allowedRoles: ['Admin'] },
    { label: 'Projects', icon: 'folder', route: '/projects', allowedRoles: ['Admin', 'Project Manager'] },
    { label: 'Tasks', icon: 'task', route: '/tasks', allowedRoles: ['Admin', 'Project Manager', 'Team Member'] },
    { label: 'Resources', icon: 'engineering', route: '/resources', allowedRoles: ['Admin'] },
    { label: 'Reports', icon: 'bar_chart', route: '/reports', allowedRoles: ['Admin', 'Project Manager'] }
  ];

  constructor() {
    this.breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.Tablet])
      .pipe(takeUntil(this.destroy$))
      .subscribe((result: { matches: boolean }) => {
        this.isMobile = result.matches;
        this.sidenavOpened = !this.isMobile;
        if (this.isMobile) {
          this.isCollapsed = false;
        }
      });
  }

  trackMenuItem(index: number, item: { route: string; label: string }): string {
    return item.route;
  }

  toggleSidenav(): void {
    if (this.isMobile) {
      this.sidenavOpened = !this.sidenavOpened;
      return;
    }

    this.isCollapsed = !this.isCollapsed;
  }

  toggleCollapse(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  closeSidenavIfNeeded(): void {
    if (this.isMobile) {
      this.sidenavOpened = false;
    }
  }

  logout(): void {
    this.authService.logout();
    this.closeSidenavIfNeeded();
    this.router.navigate(['/auth/login']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
