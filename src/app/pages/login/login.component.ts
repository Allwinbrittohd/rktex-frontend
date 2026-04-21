import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

// ✅ Login response type
interface LoginResponse {
  token: string;
  userId: number;
  role: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  message: string = '';

  constructor(
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  login() {
    this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, {
      email: this.email,
      password: this.password
    }).subscribe({
      next: (res) => {
        // ✅ Store JWT & user info
        localStorage.setItem('token', res.token);
        localStorage.setItem('role', res.role);
        localStorage.setItem('user', JSON.stringify({ userId: res.userId }));

        // ✅ Redirect by role
        if (res.role === 'ADMIN' || res.role === 'ROLE_ADMIN') {
          this.router.navigate(['/admin/products']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: () => {
        this.message = 'Invalid email or password';
      }
    });
  }
}
