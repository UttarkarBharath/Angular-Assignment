import { Routes } from '@angular/router';
import { UsersComponent } from './users.component';
import { UserDetailsResolver } from './user-details.resolver';

export const USERS_ROUTES: Routes = [
  { path: '', component: UsersComponent },
  {
    path: ':id',
    component: UsersComponent,
    resolve: { userData: UserDetailsResolver }
  }
];
