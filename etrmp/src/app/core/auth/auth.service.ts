import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { NotificationService } from '../notifications/notification.service';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Project Manager' | 'Team Member';
  password: string;
}

interface StoredAuthSession {
  token: string;
  user: AuthUser;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  passwordResetRequested: boolean;
}

export interface LoginAction {
  type: 'login';
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LogoutAction {
  type: 'logout';
}

export interface RequestPasswordResetAction {
  type: 'request-password-reset';
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly storageKey = 'etrmp-auth-session';

  private readonly mockUsers: AuthUser[] = [
    { id: '1', name: 'Alex Chen', email: 'admin@example.com', role: 'Admin', password: 'admin123' },
    { id: '2', name: 'Priya Singh', email: 'manager@example.com', role: 'Project Manager', password: 'manager123' },
    { id: '3', name: 'Noah Patel', email: 'member@example.com', role: 'Team Member', password: 'member123' }
  ];

  private readonly stateSubject = new BehaviorSubject<AuthState>(this.createInitialState());

  readonly state$ = this.stateSubject.asObservable();
  readonly currentUser$ = this.select((state) => state.user);
  readonly isAuthenticated$ = this.select((state) => state.isAuthenticated);
  readonly loading$ = this.select((state) => state.loading);
  readonly error$ = this.select((state) => state.error);
  readonly passwordResetRequested$ = this.select((state) => state.passwordResetRequested);

  constructor(private readonly notificationService: NotificationService) {
    this.restoreSession();
  }

  dispatch(action: LoginAction | LogoutAction | RequestPasswordResetAction): void {
    switch (action.type) {
      case 'login':
        this.login(action.email, action.password, action.rememberMe);
        break;
      case 'logout':
        this.logout();
        break;
      case 'request-password-reset':
        this.requestPasswordReset(action.email);
        break;
    }
  }

  login(email: string, password: string, rememberMe: boolean): AuthUser | null {
    this.setState({ loading: true, error: null, passwordResetRequested: false });

    const user = this.mockUsers.find((entry) => entry.email.toLowerCase() === email.trim().toLowerCase());

    if (!user || user.password !== password.trim()) {
      this.setState({ user: null, token: null, isAuthenticated: false, loading: false, error: 'Invalid email or password.', passwordResetRequested: false });
      return null;
    }

    const session: StoredAuthSession = {
      token: this.generateMockJwt(user),
      user
    };

    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(this.storageKey, JSON.stringify(session));

    this.setState({ user, token: session.token, isAuthenticated: true, loading: false, error: null, passwordResetRequested: false });
    this.notificationService.success(`Welcome back, ${user.name}!`);
    return user;
  }

  requestPasswordReset(email: string): boolean {
    this.setState({ loading: true, error: null, passwordResetRequested: false });

    const exists = this.mockUsers.some((user) => user.email.toLowerCase() === email.trim().toLowerCase());
    if (!exists) {
      this.setState({ loading: false, error: 'No account found for that email.', passwordResetRequested: false });
      this.notificationService.warning('No account found for that email.');
      return false;
    }

    localStorage.setItem('etrmp-password-reset', email.trim());
    this.setState({ loading: false, error: null, passwordResetRequested: true });
    this.notificationService.info('Password reset instructions were sent.');
    return true;
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    sessionStorage.removeItem(this.storageKey);
    this.setState(this.createInitialState());
    this.notificationService.info('You have been signed out.');
  }

  isAuthenticated(): boolean {
    return this.stateSubject.value.isAuthenticated || (this.getToken() !== null && this.getCurrentUser() !== null);
  }

  getCurrentUser(): AuthUser | null {
    return this.stateSubject.value.user ?? this.readSession()?.user ?? null;
  }

  getToken(): string | null {
    return this.stateSubject.value.token ?? this.readSession()?.token ?? null;
  }

  hasRole(role: string): boolean {
    return this.getCurrentUser()?.role === role;
  }

  private select<T>(selector: (state: AuthState) => T): any {
    return this.state$.pipe(map(selector), shareReplay({ bufferSize: 1, refCount: true }));
  }

  private createInitialState(): AuthState {
    return {
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,
      passwordResetRequested: false
    };
  }

  private setState(partial: Partial<AuthState>): void {
    this.stateSubject.next({ ...this.stateSubject.value, ...partial });
  }

  private restoreSession(): void {
    const session = this.readSession();
    if (!session) {
      return;
    }

    this.setState({ user: session.user, token: session.token, isAuthenticated: true, loading: false, error: null, passwordResetRequested: false });
  }

  private readSession(): StoredAuthSession | null {
    const raw = localStorage.getItem(this.storageKey) ?? sessionStorage.getItem(this.storageKey);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as StoredAuthSession;
    } catch {
      return null;
    }
  }

  private generateMockJwt(user: AuthUser): string {
    return `mock-jwt.${user.role.toLowerCase().replace(/\s+/g, '-')}.${Date.now()}`;
  }
}
