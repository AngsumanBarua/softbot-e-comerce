import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { Router } from '@angular/router';
import { User, UserRole, AuthResponse } from '../models';
import { DataService } from './data.service';
import { NotificationService } from './notification.service';

const TOKEN_KEY = 'shop_auth_token';
const SESSION_TOKEN_KEY = 'shop_auth_token_session';

/** Simple JWT-like token encoder/decoder (mock — not real JWT for demo purposes) */
function encodeToken(user: Omit<User, 'password'>): string {
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    iat: Date.now(),
    exp: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
  };
  return btoa(JSON.stringify({ header: { alg: 'HS256' }, payload }));
}

function decodeToken(token: string): any | null {
  try {
    const decoded = JSON.parse(atob(token));
    if (decoded.payload.exp < Date.now()) return null; // expired
    return decoded.payload;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private dataService = inject(DataService);
  private router = inject(Router);

  // Reactive state
  private _currentUser = signal<Omit<User, 'password'> | null>(null);
  private _isLoading = signal(false);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  readonly isLoggedIn = computed(() => this._currentUser() !== null);
  readonly isAdmin = computed(() => this._currentUser()?.role === UserRole.Admin);
  readonly isCustomer = computed(() => this._currentUser()?.role === UserRole.Customer);
  readonly userRole = computed(() => this._currentUser()?.role ?? null);
  readonly userName = computed(() => this._currentUser()?.name ?? '');

  constructor() {
    this.restoreSession();
  }

  /** Attempt login with email and password */
  login(email: string, password: string, rememberMe: boolean = false): AuthResponse | null {
    const user = this.dataService.findUserByEmail(email);
    if (!user || user.password !== password) {
      return null;
    }

    const { password: _, ...safeUser } = user;
    const token = encodeToken(safeUser);

    if (rememberMe) {
      localStorage.setItem(TOKEN_KEY, token);
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    } else {
      sessionStorage.setItem(SESSION_TOKEN_KEY, token);
      localStorage.removeItem(TOKEN_KEY);
    }

    this._currentUser.set(safeUser);
    return { token, user: safeUser };
  }

  /** Register a new customer */
  register(data: { email: string; password: string; name: string; mobile: string; address: string }): AuthResponse | null {
    const existing = this.dataService.findUserByEmail(data.email);
    if (existing) return null;

    const user = this.dataService.createUser({
      ...data,
      role: UserRole.Customer
    });

    const { password: _, ...safeUser } = user;
    const token = encodeToken(safeUser);
    localStorage.setItem(TOKEN_KEY, token);
    this._currentUser.set(safeUser);
    return { token, user: safeUser };
  }

  /** Logout and clear session */
  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    this._currentUser.set(null);
    this.router.navigate(['/']);
  }

  /** Admin logout — redirects to admin login */
  adminLogout(): void {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    this._currentUser.set(null);
    this.router.navigate(['/admin/login']);
  }

  /** Update current user profile */
  updateProfile(data: Partial<User>): boolean {
    const user = this._currentUser();
    if (!user) return false;

    const updated = this.dataService.updateUser(user.id, data);
    if (updated) {
      const { password: _, ...safeUser } = updated;
      this._currentUser.set(safeUser);

      // Refresh token
      const token = encodeToken(safeUser);
      const inLocal = localStorage.getItem(TOKEN_KEY);
      if (inLocal) {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        sessionStorage.setItem(SESSION_TOKEN_KEY, token);
      }
      return true;
    }
    return false;
  }

  /** Get auth token */
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(SESSION_TOKEN_KEY);
  }

  /** Restore session from stored token */
  private restoreSession(): void {
    const token = this.getToken();
    if (!token) return;

    const payload = decodeToken(token);
    if (!payload) {
      // Token expired — clear
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
      return;
    }

    const user = this.dataService.findUserById(payload.sub);
    if (user) {
      const { password: _, ...safeUser } = user;
      this._currentUser.set(safeUser);
    }
  }
}
