import { Routes } from '@angular/router';
import { ProjectDetailsComponent } from './project-details.component';
import { ProjectsComponent } from './projects.component';
import { ProjectDetailsResolver } from './project-details.resolver';

export const PROJECTS_ROUTES: Routes = [
  { path: '', component: ProjectsComponent },
  {
    path: ':id',
    component: ProjectDetailsComponent,
    resolve: { projectData: ProjectDetailsResolver }
  }
];
