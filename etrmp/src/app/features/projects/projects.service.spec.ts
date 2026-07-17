import { TestBed } from '@angular/core/testing';
import { ProjectsService } from './projects.service';
import { NotificationService } from '../../core/notifications/notification.service';
import { Project } from './project.model';

describe('ProjectsService', () => {
  let service: ProjectsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectsService, { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['success', 'info', 'warning']) }]
    });
    service = TestBed.inject(ProjectsService);
  });

  it('should load projects and select one', () => {
    service.loadProjects().subscribe();
    service.selectProject(1);

    service.selectedProject$.subscribe((project: Project | null) => {
      expect(project?.id).toBe(1);
    });
  });

  it('should create and delete a project', () => {
    const project: Project = {
      id: 0,
      projectName: 'New Project',
      projectCode: 'NP-001',
      description: 'desc',
      startDate: '2026-01-01',
      endDate: '2026-02-01',
      manager: 'Ava',
      status: 'Planning',
      priority: 'Low',
      budget: 1000,
      progress: 10
    };

    service.createProject(project).subscribe();
    service.deleteProject(999).subscribe();

    service.projects$.subscribe((projects: Project[]) => {
      expect(projects.length).toBeGreaterThan(0);
    });
  });
});
