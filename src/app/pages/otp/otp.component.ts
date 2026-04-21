import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-otp',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './otp.component.html'
})
export class OtpComponent {
  otp = '';
  message = '';

  constructor(private http: HttpClient, private router: Router) {}

  validateOtp() {
    const email = localStorage.getItem('signup_email');
    if (!email) {
      this.message = 'Email not found. Please signup again.';
      return;
    }

    // ✅ Correct backend endpoint
    this.http.post(`${environment.apiUrl}/auth/otp/validate`, { email, otp: this.otp }).subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error(err);
        this.message = 'Invalid OTP or expired. Try again.';
      }
    });
  }

  resendOtp() {
    const email = localStorage.getItem('signup_email');
    if (!email) {
      this.message = 'Email not found. Please signup again.';
      return;
    }

    // ✅ Correct backend endpoint
    this.http.post(`${environment.apiUrl}/auth/otp/generate`, { email }).subscribe({
      next: () => this.message = 'OTP resent to your email.',
      error: (err) => {
        console.error(err);
        this.message = 'Failed to resend OTP. Try later.';
      }
    });
  }
}
