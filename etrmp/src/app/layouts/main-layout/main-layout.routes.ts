import { Routes } from '@angular/router';
import { MainLayoutComponent } from './main-layout.component';
import { RoleGuard } from '../../core/auth/role.guard';

export const MAIN_LAYOUT_ROUTES: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: '',
        loadChildren: () => import('../../features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES)
      },
      {
        path: 'users',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadChildren: () => import('../../features/users/users.routes').then((m) => m.USERS_ROUTES)
      },
      {
        path: 'projects',
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Project Manager'] },
        loadChildren: () => import('../../features/projects/projects.routes').then((m) => m.PROJECTS_ROUTES)
      },
      {
        path: 'tasks',
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Project Manager', 'Team Member'] },
        loadChildren: () => import('../../features/tasks/tasks.routes').then((m) => m.TASKS_ROUTES)
      },
      {
        path: 'resources',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadChildren: () => import('../../features/resources/resources.routes').then((m) => m.RESOURCES_ROUTES)
      },
      {
        path: 'reports',
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Project Manager'] },
        loadChildren: () => import('../../features/reports/reports.routes').then((m) => m.REPORTS_ROUTES)
      }
    ]
  }
];
