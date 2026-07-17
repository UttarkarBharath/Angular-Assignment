import { Injectable } from '@angular/core';
import { BehaviorSubject, of } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { Project } from './project.model';
import { NotificationService } from '../../core/notifications/notification.service';

export interface ProjectsState {
  projects: Project[];
  selectedProjectId: number | null;
  loading: boolean;
  error: string | null;
}

export interface LoadProjectsAction {
  type: 'load-projects';
}

export interface SelectProjectAction {
  type: 'select-project';
  projectId: number;
}

export interface CreateProjectAction {
  type: 'create-project';
  project: Project;
}

export interface UpdateProjectAction {
  type: 'update-project';
  project: Project;
}

export interface DeleteProjectAction {
  type: 'delete-project';
  projectId: number;
}

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private readonly stateSubject = new BehaviorSubject<ProjectsState>(this.createInitialState());

  readonly state$ = this.stateSubject.asObservable();

  constructor(private readonly notificationService: NotificationService) {}
  readonly projects$ = this.select((state) => state.projects);
  readonly loading$ = this.select((state) => state.loading);
  readonly error$ = this.select((state) => state.error);
  readonly selectedProject$ = this.select((state) => (state.selectedProjectId ? state.projects.find((project) => project.id === state.selectedProjectId) ?? null : null));

  dispatch(action: LoadProjectsAction | SelectProjectAction | CreateProjectAction | UpdateProjectAction | DeleteProjectAction): void {
    switch (action.type) {
      case 'load-projects':
        this.loadProjects();
        break;
      case 'select-project':
        this.selectProject(action.projectId);
        break;
      case 'create-project':
        this.createProject(action.project);
        break;
      case 'update-project':
        this.updateProject(action.project);
        break;
      case 'delete-project':
        this.deleteProject(action.projectId);
        break;
    }
  }

  loadProjects() {
    this.setState({ loading: true, error: null });
    return of([...this.stateSubject.value.projects]).pipe(
      map((projects) => {
        this.setState({ projects: projects as Project[], loading: false, error: null });
        return projects;
      })
    );
  }

  getProjects() {
    return of([...this.stateSubject.value.projects]);
  }

  getProjectById(id: number) {
    return of(this.stateSubject.value.projects.find((project: Project) => project.id === id));
  }

  selectProject(id: number): void {
    this.setState({ selectedProjectId: id });
  }

  createProject(project: Project) {
    this.setState({ loading: true, error: null });
    const newProject = { ...project, id: Date.now() };
    const nextProjects = [newProject, ...this.stateSubject.value.projects];
    this.setState({ projects: nextProjects, loading: false, error: null });
    this.notificationService.success(`Project ${newProject.projectName} created.`);
    return of(newProject);
  }

  updateProject(project: Project) {
    this.setState({ loading: true, error: null });
    const nextProjects = this.stateSubject.value.projects.map((item: Project) => (item.id === project.id ? project : item));
    this.setState({ projects: nextProjects, loading: false, error: null });
    this.notificationService.info(`Project ${project.projectName} updated.`);
    return of(project);
  }

  deleteProject(id: number) {
    this.setState({ loading: true, error: null });
    const nextProjects = this.stateSubject.value.projects.filter((project: Project) => project.id !== id);
    this.setState({ projects: nextProjects, loading: false, error: null });
    this.notificationService.warning('Project removed from the portfolio.');
    return of(void 0);
  }

  private createInitialState(): ProjectsState {
    return {
      projects: [
        {
          id: 1,
          projectName: 'Enterprise Portal Redesign',
          projectCode: 'EPR-101',
          description: 'Modernize the enterprise portal for task and resource management.',
          startDate: '2026-01-15',
          endDate: '2026-08-30',
          manager: 'Ava Chen',
          status: 'In Progress',
          priority: 'High',
          budget: 180000,
          progress: 72
        },
        {
          id: 2,
          projectName: 'Mobile Workforce App',
          projectCode: 'MWA-202',
          description: 'Build a mobile-first experience for field operations.',
          startDate: '2026-03-01',
          endDate: '2026-09-15',
          manager: 'Noah Patel',
          status: 'Planning',
          priority: 'Medium',
          budget: 125000,
          progress: 24
        },
        {
          id: 3,
          projectName: 'Analytics Platform',
          projectCode: 'ANP-303',
          description: 'Deliver KPI dashboards and reporting pipelines.',
          startDate: '2025-11-10',
          endDate: '2026-06-20',
          manager: 'Mia Alvarez',
          status: 'Completed',
          priority: 'Critical',
          budget: 240000,
          progress: 100
        }
      ],
      selectedProjectId: null,
      loading: false,
      error: null
    };
  }

  private select<T>(selector: (state: ProjectsState) => T): any {
    return this.state$.pipe(map(selector), shareReplay({ bufferSize: 1, refCount: true }));
  }

  private setState(partial: Partial<ProjectsState>): void {
    this.stateSubject.next({ ...this.stateSubject.value, ...partial });
  }
}
