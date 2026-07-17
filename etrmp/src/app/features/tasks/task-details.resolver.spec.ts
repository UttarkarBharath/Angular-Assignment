import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { of } from 'rxjs';
import { TaskDetailsResolver } from './task-details.resolver';
import { TasksService } from './tasks.service';

describe('TaskDetailsResolver', () => {
  let resolver: TaskDetailsResolver;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TaskDetailsResolver,
        { provide: TasksService, useValue: jasmine.createSpyObj('TasksService', ['getTasks']) }
      ]
    });
    resolver = TestBed.inject(TaskDetailsResolver);
  });

  it('should resolve invalid ids', () => {
    const route = { paramMap: { get: () => null } } as unknown as ActivatedRouteSnapshot;

    resolver.resolve(route).subscribe((result: { error: string | null }) => {
      expect(result.error).toBe('Invalid task id.');
    });
  });
});
