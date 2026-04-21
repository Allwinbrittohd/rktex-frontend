import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './forgot-password.component.html',
})
export class ForgotPasswordComponent {
  email: string = '';
  message: string = '';
  error: string = '';

  constructor(private http: HttpClient, private router: Router) {}

  sendResetLink() {
    if (!this.email) {
      this.error = 'Please enter your email';
      this.message = '';
      return;
    }

    this.http.post(`${environment.apiUrl}/auth/forgot-password`, { email: this.email })
      .subscribe({
        next: () => {
          localStorage.setItem('reset_email', this.email);
          this.router.navigate(['/reset-password']); // go to reset page
        },
        error: (err) => {
          this.error = err.error?.message || 'Something went wrong. Check email.';
          this.message = '';
        }
      });
  }
}
