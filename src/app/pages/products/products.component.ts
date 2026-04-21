import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../auth/auth.service';
import { WishlistService } from '../../services/wishlist.service';
import { CartService } from '../../services/cart.service';
import { BuyNowService } from '../../services/buynow.service';
import { ProductReviewService } from '../../services/product-review.service';
import { environment } from '../../../environments/environment';
import { PromoService } from '../../services/promo.service';
import { forkJoin } from 'rxjs';

export interface Product {
  productId: number;
  name: string;
  imageUrl: string;
  price: number;
  discount: number;
  stock: number;
  description: string;
  averageRating: number;
  reviewCount?: number;
  boughtCount?: string;
  deliveryText?: string;
  mrp?: number;
  about?: string;
  tags?: string;
  imageFilename?: string;
  promo?: { promoName: string; couponAmount: number; expiryDate: string } | null;
  
}

interface CartResponseItem {
  cart_details_id: number;
  product_id: number;
  product_name: string;
  totalPrice: number;
  quantity: number;
  color?: string;
  size?: string;
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, HttpClientModule, RouterModule],
  templateUrl: './products.component.html'
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  wishlistIds: number[] = [];
  cartItems: any[] = [];
  userRatingMap: { [productId: number]: number } = {};
  cartCount: number = 0;
  productQuantityMap: { [productId: number]: number } = {};
  Math = Math;

  constructor(
    public productService: ProductService,
    private cartService: CartService,
    public authService: AuthService,
    private buyNowService: BuyNowService,
    private wishlistService: WishlistService,
    private reviewService: ProductReviewService,
    private promoService: PromoService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.loadProductsWithPromos();

    if (this.authService.isLoggedIn()) {
      this.loadWishlist();
      this.cartService.cartCount$.subscribe(count => this.cartCount = count);

      const userId = Number(this.authService.getUserId());
      if (userId) this.cartService.refreshCartCount(userId);
    }
  }

  /** 🔹 Load products and merge with promos */
  /** 🔹 Load products and merge with promos */
loadProductsWithPromos(): void {
  this.productService.getAllProducts().subscribe({
    next: (products: any[]) => {
      this.promoService.getAllPromos().subscribe({
        next: (promos: any[]) => {

          console.log('Products:', products);
          console.log('Promos:', promos);

          this.products = products.map((p: any) => {
            const mrp = p.mrp ?? p.price ?? 0;
            const discount = p.discount ?? 0;
            const finalPrice = +(mrp - (mrp * discount) / 100).toFixed(2);

            // Match promo by productId
            const productPromo = promos.find(
              (promo: any) =>
                (promo.productId ?? promo.product_id) === p.productId &&
                new Date(promo.expiryDate) > new Date()
            );

            const avgRating = p.averageRating
              ? +p.averageRating
              : +(Math.random() * 1 + 4).toFixed(1);

            return {
              productId: p.productId,
              name: p.name,
              imageUrl: p.imageUrl || p.imageFilename || 'assets/no-image.png',
              mrp,
              discount,
              price: finalPrice,
              stock: p.stock,
              description: p.description,
              averageRating: avgRating,
              reviewCount: Math.floor(Math.random() * 1000) + 50,
              boughtCount: Math.random() > 0.5 ? '50+ bought in past month' : '100+ bought in past month',
              deliveryText: Math.random() > 0.5 ? 'FREE delivery Tomorrow' : 'FREE delivery Sat, 30 Aug',
              promo: productPromo
                ? {
                    promoName: productPromo.promoName,
                    couponAmount: productPromo.couponAmount,
                    expiryDate: productPromo.expiryDate
                  }
                : null
            };
          });
        },
        error: err => console.error('Error fetching promos', err)
      });
    },
    error: err => console.error('Error fetching products', err)
  });
}



  loadWishlist(): void {
    this.wishlistService.getWishlist().subscribe({
      next: (data: any[]) => this.wishlistIds = data.map(item => item.product_id),
      error: err => console.error(err)
    });
  }

  isInWishlist(productId: number): boolean {
    return this.wishlistIds.includes(productId);
  }

  toggleWishlist(product: Product): void {
    if (!this.authService.isLoggedIn()) {
      alert('Please login!');
      this.router.navigate(['/login']);
      return;
    }
    const productId = product.productId;
    if (this.isInWishlist(productId)) {
      this.wishlistIds = this.wishlistIds.filter(id => id !== productId);
      this.wishlistService.removeFromWishlist(productId).subscribe();
    } else {
      this.wishlistIds.push(productId);
      this.wishlistService.addToWishlist(productId).subscribe();
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getImageUrl(path: string | null | undefined): string {
    if (!path) return `${environment.apiUrl}/uploads/no-image.png`;
    if (path.startsWith('http')) return path;
    return `${environment.apiUrl}/uploads/${path}`;
  }

  onImageError(event: any) {
    event.target.src = `${environment.apiUrl}/uploads/no-image.png`;
  }

  getFullStars(product: Product): number {
    return Math.floor(this.userRatingMap[product.productId] || product.averageRating);
  }

  hasPartialStar(product: Product): boolean {
    const rating = this.userRatingMap[product.productId] || product.averageRating;
    return rating % 1 !== 0;
  }

  getGradient(product: Product): string {
    const rating = this.userRatingMap[product.productId] || product.averageRating;
    const percent = (rating - Math.floor(rating)) * 100;
    return `linear-gradient(90deg, gold ${percent}%, lightgray ${percent}%)`;
  }
}
