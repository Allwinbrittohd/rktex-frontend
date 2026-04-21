import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { DashboardService } from '../services/dashboard.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {

  dashboardData: any;
  dashboardProducts: any[] = []; // ✅ Add this

  constructor(
    private dashboardService: DashboardService,
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const userId = this.authService.getUserId();
    if (userId === null) {
      console.error('User ID not found. Redirect to login.');
      this.router.navigate(['/login']);
      return;
    }

    this.dashboardService.getDashboard(userId).subscribe({
      next: (data: any) => {
        this.dashboardData = data;
        // ✅ Get first 3 products for dashboard preview
        this.dashboardProducts = data.products?.slice(0, 3) || [];
      },
      error: (err: any) => console.error(err)
    });
  }

  navigate(route: string) {
    this.router.navigate([route]);
  }

  logout(): void {
    this.dashboardService.logout().subscribe({
      next: () => {
        this.authService.logout();
        this.router.navigate(['/login']);
      },
      error: (err: any) => console.error(err)
    });
  }

  goToOrders(): void {
    if (this.authService.isAdmin()) {
      this.router.navigate(['/admin/orders']);
    } else {
      this.router.navigate(['/orders']);
    }
  }

  // ✅ Add this method
  viewFullProducts(): void {
    this.router.navigate(['/products']);
  }
}
