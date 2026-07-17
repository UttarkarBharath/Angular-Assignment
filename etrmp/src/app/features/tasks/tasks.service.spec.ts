import { TestBed } from '@angular/core/testing';
import { TasksService } from './tasks.service';
import { NotificationService } from '../../core/notifications/notification.service';
import { TaskItem } from './task.model';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TasksService, { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['success', 'info', 'warning']) }]
    });
    service = TestBed.inject(TasksService);
  });

  it('should load tasks and select a task', () => {
    service.loadTasks().subscribe();
    service.selectTask(101);

    service.selectedTask$.subscribe((task: TaskItem | null) => {
      expect(task?.taskId).toBe(101);
    });
  });

  it('should save the board state', () => {
    const tasks = service['stateSubject'].value.tasks;

    service.saveBoard(tasks).subscribe((result: TaskItem[]) => {
      expect(result.length).toBe(tasks.length);
    });
  });
});
