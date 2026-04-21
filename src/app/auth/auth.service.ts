import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import { environment } from '../../environments/environment';



@Injectable({ providedIn: 'root' })
export class AuthService {
private baseUrl = `${environment.apiUrl}/auth`;






  constructor(private http: HttpClient, private router: Router) {}

  signup(userData: any) {
    return this.http.post(`${this.baseUrl}/register`, userData);
  }

  login(credentials: any) {
    return this.http.post(`${this.baseUrl}/login`, credentials);
  }

  sendOtp(email: string) {
  return this.http.post(`${environment.apiUrl}/otp`, { email });
}

verifyOtp(data: any) {
  return this.http.post(`${environment.apiUrl}/otp/validate`, data);
}

clearOtp(email: string) {
  return this.http.request('delete', `${environment.apiUrl}/auth/otp/clear`, { body: { email } });
}


  forgetPassword(email: string) {
    return this.http.post(`${this.baseUrl}/forget-password`, { email });
  }

  resetPassword(data: any) {
    return this.http.post(`${this.baseUrl}/reset-password`, data);
  }

  setToken(token: string) {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
  const token = this.getToken();
  if (!token) return false;

  return true;
}


  setUser(user: any) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  getUserId(): number | null {
    const user = localStorage.getItem('user');
    if (!user) return null;
    try {
      const parsedUser = JSON.parse(user);
      return parsedUser.userId ? Number(parsedUser.userId) : null;
    } catch {
      return null;
    }
  }

  // NEW METHOD: getRole reads user role from localStorage user object
  // auth.service.ts
getRole(): string {
  const token = localStorage.getItem('token');
  if (!token) return '';
  const payload = JSON.parse(atob(token.split('.')[1]));
  return payload.roles?.[0] || ''; // e.g., ROLE_ADMIN or ROLE_USER
}

isAdmin(): boolean {
  const user = this.getUserFromToken(); // parse token payload
  return user?.roles?.includes('ROLE_ADMIN');
}

getUserFromToken() {
  const token = localStorage.getItem('token');
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload; // payload should have roles array
  } catch (e) {
    return null;
  }
}


  clearUserData() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  logout() {
    this.clearUserData();
    this.router.navigate(['/login']);
  }
}
