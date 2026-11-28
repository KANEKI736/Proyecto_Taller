import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { LoginResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private urlLogin = 'http://localhost:8080/api/auth/login';

  constructor(private http: HttpClient) {}

  login(login: string, password: string, rol: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(this.urlLogin, { login, password, rol }).pipe(
      tap(resp => localStorage.setItem('sesion', JSON.stringify(resp)))
    );
  }

  logout(): void {
    localStorage.removeItem('sesion');
  }

  getSesion(): LoginResponse | null {
    const texto = localStorage.getItem('sesion');
    return texto ? JSON.parse(texto) : null;
  }

  getToken(): string | null {
    return this.getSesion()?.token ?? null;
  }

  getRoles(): string[] {
    const token = this.getToken();
    if (!token) return [];
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(payload)).authorities ?? [];
    } catch {
      return [];
    }
  }
}