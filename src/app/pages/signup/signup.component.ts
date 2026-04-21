import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './signup.component.html'
})
export class SignupComponent {

  user = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phoneNumber: '',
    role: 'USER'   // ✅ Always USER, no dropdown in UI
  };

  message = '';

  constructor(private http: HttpClient, private router: Router) {}

  register() {
  this.message = '';

  // ✅ Trim and validate email
  this.user.email = this.user.email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(this.user.email)) {
    this.message = 'Enter a valid email address';
    return;
  }

  // ✅ Proceed if email format is correct
  this.http.post(`${environment.apiUrl}/auth/register`, this.user).subscribe({
    next: () => {
      this.http.post(`${environment.apiUrl}/auth/otp/generate`, { email: this.user.email }).subscribe({
        next: () => {
          localStorage.setItem('signup_email', this.user.email);
          this.router.navigate(['/otp']);
        },
        error: () => this.message = 'OTP sending failed!'
      });
    },
    error: (err) => {
      if (err.error && err.error.message) {
        this.message = err.error.message;
      } else {
        this.message = 'Signup failed. Try again.';
      }
    }
  });
}

}

