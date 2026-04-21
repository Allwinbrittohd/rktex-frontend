import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { WishlistService } from '../../services/wishlist.service';
import { AuthService } from '../../auth/auth.service';


@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './wishlist.component.html'
})
export class WishlistComponent implements OnInit {
  wishlist: any[] = [];

  constructor(
    private wishlistService: WishlistService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) this.loadWishlist(); 
  }

  loadWishlist(): void {
    this.wishlistService.getWishlist().subscribe({
      next: (data: any[]) => {
        this.wishlist = data.map(item => ({
          productId: item.product_id,
          name: item.product_name,
          imageUrl: item.imageUrl || 'assets/no-image.png',
          price: item.totalPrice
        }));
      },
      error: (err) => console.error('Error loading wishlist', err)
    });
  }

  removeFromWishlist(productId: number) {
    this.wishlistService.removeFromWishlist(productId).subscribe({
      next: () => {
        this.wishlist = this.wishlist.filter(item => item.productId !== productId);
      },
      error: (err) => console.error('Error removing from wishlist', err)
    });
  }
}
