import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { of } from 'rxjs';
import { UserDetailsResolver } from './user-details.resolver';
import { UsersService } from './users.service';

describe('UserDetailsResolver', () => {
  let resolver: UserDetailsResolver;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UserDetailsResolver,
        { provide: UsersService, useValue: jasmine.createSpyObj('UsersService', ['getUserById']) }
      ]
    });
    resolver = TestBed.inject(UserDetailsResolver);
  });

  it('should resolve invalid ids', () => {
    const route = { paramMap: { get: () => null } } as unknown as ActivatedRouteSnapshot;

    resolver.resolve(route).subscribe((result: { error: string | null }) => {
      expect(result.error).toBe('Invalid user id.');
    });
  });
});
