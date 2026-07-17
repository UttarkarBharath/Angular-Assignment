import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const user = this.authService.getCurrentUser();
    const allowedRoles = route.data['roles'] as string[] | undefined;

    if (!user) {
      return this.router.createUrlTree(['/auth/login']);
    }

    if (!allowedRoles || allowedRoles.includes(user.role)) {
      return true;
    }

    return this.router.createUrlTree(['/unauthorized']);
  }
}
