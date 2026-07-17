import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map, startWith } from 'rxjs/operators';
import { ProjectsService } from './projects.service';
import { Project } from './project.model';

export interface ProjectDetailsResolution {
  project: Project | null;
  loading: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class ProjectDetailsResolver implements Resolve<ProjectDetailsResolution> {
  constructor(private readonly projectsService: ProjectsService) {}

  resolve(route: ActivatedRouteSnapshot): any {
    const id = Number(route.paramMap.get('id'));

    if (!id) {
      return of({ project: null, loading: false, error: 'Invalid project id.' });
    }

    return this.projectsService.getProjectById(id).pipe(
      map((project) => ({ project: project ?? null, loading: false, error: project ? null : 'Project not found.' })),
      catchError(() => of({ project: null, loading: false, error: 'Unable to load project details.' })),
      startWith({ project: null, loading: true, error: null })
    );
  }
}
