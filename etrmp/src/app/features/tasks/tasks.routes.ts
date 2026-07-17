import { Routes } from '@angular/router';
import { TasksComponent } from './tasks.component';
import { TaskDetailsResolver } from './task-details.resolver';

export const TASKS_ROUTES: Routes = [
  { path: '', component: TasksComponent },
  {
    path: ':id',
    component: TasksComponent,
    resolve: { taskData: TaskDetailsResolver }
  }
];
