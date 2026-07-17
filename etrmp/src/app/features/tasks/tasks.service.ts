import { Injectable } from '@angular/core';
import { BehaviorSubject, from, of } from 'rxjs';
import { delay, map, mergeMap, shareReplay, toArray } from 'rxjs/operators';
import { TaskItem } from './task.model';
import { NotificationService } from '../../core/notifications/notification.service';

export interface TasksState {
  tasks: TaskItem[];
  selectedTaskId: number | null;
  loading: boolean;
  error: string | null;
}

export interface LoadTasksAction {
  type: 'load-tasks';
}

export interface SelectTaskAction {
  type: 'select-task';
  taskId: number;
}

export interface CreateTaskAction {
  type: 'create-task';
  task: TaskItem;
}

export interface UpdateTaskAction {
  type: 'update-task';
  task: TaskItem;
}

export interface DeleteTaskAction {
  type: 'delete-task';
  taskId: number;
}

@Injectable({ providedIn: 'root' })
export class TasksService {
  private readonly stateSubject = new BehaviorSubject<TasksState>(this.createInitialState());

  readonly state$ = this.stateSubject.asObservable();

  constructor(private readonly notificationService: NotificationService) {}
  readonly tasks$ = this.select((state) => state.tasks);
  readonly loading$ = this.select((state) => state.loading);
  readonly error$ = this.select((state) => state.error);
  readonly selectedTask$ = this.select((state) => (state.selectedTaskId ? state.tasks.find((task) => task.taskId === state.selectedTaskId) ?? null : null));

  dispatch(action: LoadTasksAction | SelectTaskAction | CreateTaskAction | UpdateTaskAction | DeleteTaskAction): void {
    switch (action.type) {
      case 'load-tasks':
        this.loadTasks();
        break;
      case 'select-task':
        this.selectTask(action.taskId);
        break;
      case 'create-task':
        this.createTask(action.task);
        break;
      case 'update-task':
        this.updateTask(action.task);
        break;
      case 'delete-task':
        this.deleteTask(action.taskId);
        break;
    }
  }

  loadTasks() {
    this.setState({ loading: true, error: null });
    return of([...this.stateSubject.value.tasks]).pipe(
      delay(250),
      map((tasks) => {
        this.setState({ tasks: tasks as TaskItem[], loading: false, error: null });
        return tasks;
      })
    );
  }

  getTasks() {
    return of([...this.stateSubject.value.tasks]).pipe(delay(250));
  }

  selectTask(id: number): void {
    this.setState({ selectedTaskId: id });
  }

  createTask(task: TaskItem) {
    this.setState({ loading: true, error: null });
    const newTask = { ...task, taskId: Date.now() };
    const nextTasks = [newTask, ...this.stateSubject.value.tasks];
    this.setState({ tasks: nextTasks, loading: false, error: null });
    this.notificationService.success(`Task ${newTask.taskName} created.`);
    return of(newTask).pipe(delay(250));
  }

  updateTask(task: TaskItem) {
    this.setState({ loading: true, error: null });
    const nextTasks = this.stateSubject.value.tasks.map((item: TaskItem) => (item.taskId === task.taskId ? task : item));
    this.setState({ tasks: nextTasks, loading: false, error: null });
    this.notificationService.info(`Task ${task.taskName} updated.`);
    return of(task).pipe(delay(250));
  }

  deleteTask(id: number) {
    this.setState({ loading: true, error: null });
    const nextTasks = this.stateSubject.value.tasks.filter((task: TaskItem) => task.taskId !== id);
    this.setState({ tasks: nextTasks, loading: false, error: null });
    this.notificationService.warning('Task removed from the board.');
    return of(true).pipe(delay(250));
  }

  saveBoard(tasks: TaskItem[]) {
    this.setState({ loading: true, error: null });
    return from(tasks).pipe(
      mergeMap((task: TaskItem) => this.updateTask(task)),
      toArray(),
      map(() => {
        this.setState({ loading: false, error: null });
        return tasks;
      })
    );
  }

  private createInitialState(): TasksState {
    return {
      tasks: [
        {
          taskId: 101,
          taskName: 'Design authentication flow',
          description: 'Create the login and role-based access experience.',
          assignedUser: 'Alex Chen',
          priority: 'High',
          dueDate: '2026-07-20',
          status: 'In Progress',
          estimatedHours: 12,
          actualHours: 8
        },
        {
          taskId: 102,
          taskName: 'Prepare sprint report',
          description: 'Summarize completed work and blockers for leadership.',
          assignedUser: 'Priya Singh',
          priority: 'Medium',
          dueDate: '2026-07-24',
          status: 'Review',
          estimatedHours: 6,
          actualHours: 5
        },
        {
          taskId: 103,
          taskName: 'QA regression cycle',
          description: 'Verify core user journeys and bug fixes.',
          assignedUser: 'Noah Patel',
          priority: 'Critical',
          dueDate: '2026-07-18',
          status: 'Backlog',
          estimatedHours: 10,
          actualHours: 0
        }
      ],
      selectedTaskId: null,
      loading: false,
      error: null
    };
  }

  private select<T>(selector: (state: TasksState) => T): any {
    return this.state$.pipe(map(selector), shareReplay({ bufferSize: 1, refCount: true }));
  }

  private setState(partial: Partial<TasksState>): void {
    this.stateSubject.next({ ...this.stateSubject.value, ...partial });
  }
}
