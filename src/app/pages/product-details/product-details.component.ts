import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ProductService, Product } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../auth/auth.service';
import { BuyNowService } from '../../services/buynow.service';
import { environment } from '../../../environments/environment';
import { ReviewRequest, ProductReviewService } from '../../services/product-review.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-details.component.html'
})
export class ProductDetailsComponent implements OnInit {
  product!: Product;
  quantity: number = 1;
  cartCount: number = 0;
  selectedColor: string = '';
  selectedSize: string = '';
  mainImage: string = '';
  fullscreenImage: string | null = null;
  currentIndex: number = 0;
  public Math = Math;
  newRating: number = 0;   // for user’s rating
  newComment: string = '';
  reviews: any[] = [];

  

  constructor(
    private route: ActivatedRoute,
    public productService: ProductService,
    private cartService: CartService,
    public authService: AuthService,
    private buyNowService: BuyNowService,
    public router: Router,
    private http: HttpClient,
    private reviewService: ProductReviewService   // ✅ FIX: inject review service
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const userId = Number(this.authService.getUserId());

    this.cartService.cartCount$.subscribe((count: number) => this.cartCount = count);
    if (userId) this.cartService.refreshCartCount(userId);

    if (id) this.loadProduct(id);
  }

  loadProduct(id: number) {
  this.productService.getProductById(id).subscribe({
    next: (data: Product) => {
      const colors = data.attributes
        ?.filter((a: any) => a.attributeName.toLowerCase() === 'color')
        .map((a: any) => a.attributeValue) || [];

      const sizes = data.attributes
        ?.filter((a: any) => a.attributeName.toLowerCase() === 'size')
        .map((a: any) => a.attributeValue) || [];

      this.product = { ...data, colors, sizes };
      this.mainImage = this.product?.images?.[0]
        || this.product.imageUrl
        || `${environment.apiUrl}/uploads/no-image.png`;

      // Average rating
      this.reviewService.getAverageRating(this.product.productId)
        .subscribe((avg: number) => this.product.averageRating = avg);

      // ✅ Fetch reviews list
      this.reviewService.getReviews(this.product.productId).subscribe({
        next: (data) => this.reviews = data,
        error: (err) => console.error(err)
      });
    },
    error: err => console.error(err)
  });
}


  refreshProduct() {
    if (this.product?.productId) this.loadProduct(this.product.productId);
  }

  addToCart() {
      if (!this.selectedColor) {
    alert('Please select a color!');
    return;
  }

  // ✅ Check size
  if (!this.selectedSize) {
    alert('Please select a size!');
    return;
  }

    const userId = Number(this.authService.getUserId());

    this.cartService.addToCart(
      userId,
      this.product.productId,
      this.quantity,
      this.selectedColor,
      this.selectedSize
    ).subscribe({
      next: () => {
        alert('Added to cart!');
        this.cartService.refreshCartCount(userId);

        // ✅ Stock decrement frontend
        this.product.stock -= this.quantity;
      },
      error: (err) => {
        console.error('Add to cart failed:', err);
        alert('Failed to add to cart');
      }
    });
  }

  increment() {
    if (this.quantity < (this.product.stock ?? 1)) this.quantity++;
  }

  decrement() {
    if (this.quantity > 1) this.quantity--;
  }

  getDiscountedPrice(product: Product): number {
    return product.mrp - (product.mrp * product.discount / 100);
  }

  selectColor(color: string) { this.selectedColor = color; }
  selectSize(size: string) { this.selectedSize = size; }

  buyNow() {

      if (!this.selectedColor) {
    alert('Please select a color!');
    return;
  }

  // ✅ Check size
  if (!this.selectedSize) {
    alert('Please select a size!');
    return;
  }
    if (!this.authService.isLoggedIn()) {
      alert('Please login!');
      this.router.navigate(['/login']);
      return;
    }

    this.buyNowService.setOrderData({
      productIds: [this.product.productId],
      totalAmount: this.getDiscountedPrice(this.product) * this.quantity,
      deliveryAddress: '',
      items: [
        {
          productId: this.product.productId,
          productName: this.product.name,
          price: this.getDiscountedPrice(this.product),
          quantity: this.quantity,
          color: this.selectedColor,
          size: this.selectedSize
        }
      ]
    });

    this.router.navigate(['/address-select']);

    // ✅ Stock decrement frontend
    this.product.stock -= this.quantity;
  }

 submitReview() {
  if (!this.authService.isLoggedIn()) {
    alert('Please login to submit a review.');
    this.router.navigate(['/login']);
    return;
  }

  if (!this.product) return;
  if (!this.newRating || !this.newComment.trim()) {
    alert('Please provide a rating and comment.');
    return;
  }

  const review: ReviewRequest = {
    rating: this.newRating,
    reviewText: this.newComment
  };

  this.reviewService.addReview(this.product.productId, review).subscribe({
  next: () => {
    alert('Review submitted successfully!');
    this.newRating = 0;
    this.newComment = '';

    // ✅ Reload reviews immediately
    this.reviewService.getReviews(this.product.productId).subscribe({
  next: (data) => {
    this.reviews = data;
    this.product.reviews = data; // sync
    this.product.reviewCount = data.length; // optional
  }
});

    // Also refresh average rating
    this.reviewService.getAverageRating(this.product.productId)
      .subscribe(avg => this.product.averageRating = avg);
  },
  error: (err) => {
    console.error('Failed to submit review', err);
    alert('Failed to submit review. Try again.');
  }
});

}


 onImageError(event: any) {
  event.target.src = `${environment.apiUrl}/products/uploads/no-image.png`;
}


  logout() { this.authService.logout(); this.router.navigate(['/login']); }
  setMainImage(img: string | undefined) { this.mainImage = img || `${environment.apiUrl}/uploads/no-image.png`; }
  openFullscreen(image: string | undefined) { this.fullscreenImage = image || null; }
  closeFullscreen() { this.fullscreenImage = null; }

  toggleWishlist(): void { if (this.product) this.product.isInWishlist = !this.product.isInWishlist; }
  isInWishlist(productId: number): boolean { return this.product?.productId === productId ? this.product?.isInWishlist ?? false : false; }
}
