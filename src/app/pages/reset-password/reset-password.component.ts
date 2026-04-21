import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent {
  email: string = '';
  otp: string = '';
  newPassword: string = '';
  otpStep: boolean = false;  // ✅ used in template
  message: string = '';

  constructor(private http: HttpClient, private router: Router) {}

  // Step 1: Send OTP
  sendOtp() {
    if (!this.email) {
      this.message = 'Please enter your email';
      return;
    }

    this.http.post(`${environment.apiUrl}/auth/forgot-password`, { email: this.email })
      .subscribe({
        next: () => {
          this.otpStep = true;  // ✅ switch to OTP step
          this.message = 'OTP sent to your email.';
        },
        error: (err) => {
          this.message = err.error?.message || 'Error sending OTP';
        }
      });
  }

  // Step 2: Reset password
  resetPassword() {
    if (!this.email || !this.otp || !this.newPassword) {
      this.message = 'Please fill all fields';
      return;
    }

    const payload = {
      email: this.email,
      otp: this.otp,
      newPassword: this.newPassword
    };

    this.http.post(`${environment.apiUrl}/auth/reset-password`, payload)
      .subscribe({
        next: () => {
          alert('Password reset successful. Please login.');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.message = err.error?.message || 'Reset failed';
        }
      });
  }
}
