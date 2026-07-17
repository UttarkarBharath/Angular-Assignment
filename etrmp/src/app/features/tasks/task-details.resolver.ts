import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map, startWith } from 'rxjs/operators';
import { TasksService } from './tasks.service';
import { TaskItem } from './task.model';

export interface TaskDetailsResolution {
  task: TaskItem | null;
  loading: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class TaskDetailsResolver implements Resolve<TaskDetailsResolution> {
  constructor(private readonly tasksService: TasksService) {}

  resolve(route: ActivatedRouteSnapshot): any {
    const id = Number(route.paramMap.get('id'));

    if (!id) {
      return of({ task: null, loading: false, error: 'Invalid task id.' });
    }

    return this.tasksService.getTasks().pipe(
      map((tasks) => {
        const task = (tasks as TaskItem[]).find((item: TaskItem) => item.taskId === id) ?? null;
        return { task, loading: false, error: task ? null : 'Task not found.' };
      }),
      catchError(() => of({ task: null, loading: false, error: 'Unable to load task details.' })),
      startWith({ task: null, loading: true, error: null })
    );
  }
}
