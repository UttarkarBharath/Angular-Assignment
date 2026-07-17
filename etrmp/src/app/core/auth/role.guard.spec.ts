import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { RoleGuard } from './role.guard';
import { AuthService } from './auth.service';

describe('RoleGuard', () => {
  let guard: RoleGuard;
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj('AuthService', ['getCurrentUser']);
    const routerSpy = jasmine.createSpyObj('Router', ['createUrlTree']);

    TestBed.configureTestingModule({
      providers: [
        RoleGuard,
        { provide: AuthService, useValue: authSpy },
        { provide: Router, useValue: routerSpy }
      ]
    });

    guard = TestBed.inject(RoleGuard);
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should allow access when role matches', () => {
    authService.getCurrentUser.and.returnValue({ role: 'Admin' } as any);
    const route = { data: { roles: ['Admin'] } } as unknown as ActivatedRouteSnapshot;

    expect(guard.canActivate(route)).toBeTrue();
  });

  it('should redirect when no user exists', () => {
    authService.getCurrentUser.and.returnValue(null);
    const tree = {} as any;
    router.createUrlTree.and.returnValue(tree);

    expect(guard.canActivate({ data: {} } as ActivatedRouteSnapshot)).toBe(tree);
  });
});
