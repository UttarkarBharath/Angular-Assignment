import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map, startWith } from 'rxjs/operators';
import { UsersService } from './users.service';
import { User } from './user.model';

export interface UserDetailsResolution {
  user: User | null;
  loading: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class UserDetailsResolver implements Resolve<UserDetailsResolution> {
  constructor(private readonly usersService: UsersService) {}

  resolve(route: ActivatedRouteSnapshot): any {
    const id = Number(route.paramMap.get('id'));

    if (!id) {
      return of({ user: null, loading: false, error: 'Invalid user id.' });
    }

    return this.usersService.getUserById(id).pipe(
      map((user) => ({ user: user ?? null, loading: false, error: user ? null : 'User not found.' })),
      catchError(() => of({ user: null, loading: false, error: 'Unable to load user details.' })),
      startWith({ user: null, loading: true, error: null })
    );
  }
}
