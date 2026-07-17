import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { of } from 'rxjs';
import { ProjectDetailsResolver } from './project-details.resolver';
import { ProjectsService } from './projects.service';

describe('ProjectDetailsResolver', () => {
  let resolver: ProjectDetailsResolver;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectDetailsResolver,
        { provide: ProjectsService, useValue: jasmine.createSpyObj('ProjectsService', ['getProjectById']) }
      ]
    });

    resolver = TestBed.inject(ProjectDetailsResolver);
  });

  it('should resolve an invalid id gracefully', () => {
    const route = { paramMap: { get: () => null } } as unknown as ActivatedRouteSnapshot;

    resolver.resolve(route).subscribe((result: { error: string | null }) => {
      expect(result.error).toBe('Invalid project id.');
    });
  });

  it('should resolve a project by id', () => {
    const projectsService = TestBed.inject(ProjectsService) as jasmine.SpyObj<ProjectsService>;
    projectsService.getProjectById.and.returnValue(of({ id: 1, projectName: 'Demo', projectCode: 'D-1', description: '', startDate: '', endDate: '', manager: '', status: 'Planning', priority: 'Low', budget: 1, progress: 1 } as any));
    const route = { paramMap: { get: () => '1' } } as unknown as ActivatedRouteSnapshot;

    resolver.resolve(route).subscribe((result: { project?: { id: number } | null; loading?: boolean }) => {
      if (result.loading === false) {
        expect(result.project?.id).toBe(1);
      }
    });
  });
});
