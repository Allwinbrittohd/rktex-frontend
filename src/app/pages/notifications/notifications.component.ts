import { Component, OnInit } from '@angular/core';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html'
})
export class NotificationsComponent implements OnInit {
  notifications: any[] = [];
  userId: number | null = null;
  loading = true;

  constructor(
    private notificationService: NotificationService,
    private authService: AuthService
  ) {}

 ngOnInit(): void {
  this.loadNotifications();
}



  loadNotifications(): void {
    if (!this.userId) return;
    this.loading = true;
    this.notificationService.getUserNotifications(this.userId).subscribe({
      next: (data) => {
        // Normalize to notificationId
        this.notifications = data.map((n: any) => ({
          notificationId: n.notificationId || n.id,
          message: n.message,
          read: n.read
        }));
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  markAsRead(notificationId: number) {
    this.notificationService.markAsRead(notificationId).subscribe({
      next: () => this.loadNotifications()
    });
  }

  deleteNotification(notificationId: number) {
    this.notificationService.deleteNotification(notificationId).subscribe({
      next: () => this.loadNotifications()
    });
  }
}
