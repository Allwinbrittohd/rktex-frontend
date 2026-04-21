import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule, Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../auth/auth.service';
import { BuyNowService } from '../../services/buynow.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, HttpClientModule, RouterModule],
  templateUrl: './cart.component.html'
})
export class CartComponent implements OnInit {
  cartItems: any[] = [];
  details: any = { products: [], subTotal: 0, discountTotal: 0, tax: 0, total: 0 };
  loading: boolean = false;
  message: string = '';
  cartCount: number = 0;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private buyNowService: BuyNowService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const userId = Number(this.authService.getUserId());
    if (!userId) {
      this.message = 'Please login to view your cart';
      return;
    }

    this.loading = true;

    this.cartService.getCartItems(userId).subscribe({
      next: (detail: any) => {
        this.details = detail || { products: [], subTotal: 0, discountTotal: 0, tax: 0, total: 0 };
        this.cartItems = this.details.products || [];
        this.loading = false;
      },
      error: (err: any) => {
        this.message = 'Failed to load cart items';
        console.error(err);
        this.loading = false;
      }
    });

    this.cartService.getActiveCartDetails(userId).subscribe({
      next: (cart: any) => {
        this.cartCount = cart.quantity || 0;
      },
      error: (err: any) => {
        console.error('Failed to load cart count', err);
        this.cartCount = 0;
      }
    });
  }

  loadCart(): void {
    const userIdStr = this.authService.getUserId();
    if (!userIdStr) {
      alert('Please login to view cart.');
      this.router.navigate(['/login']);
      return;
    }

    const userId = Number(userIdStr);

    this.cartService.getCartItems(userId).subscribe({
      next: (detail: any) => {
        this.details = detail || { products: [], subTotal: 0, discountTotal: 0, tax: 0, total: 0 };
        this.cartItems = this.details.products || [];
      },
      error: (err: any) => {
        console.error('Error loading cart items', err);
        alert('Could not load cart items.');
      }
    });

    this.cartService.getActiveCartDetails(userId).subscribe({
  next: (details: any) => {
    this.cartCount = details.products?.length || 0; // ✅ correct
  }
});

  }

  removeItem(item: any): void {
  if (confirm('Are you sure to remove this item from cart?')) {
    this.cartService.removeFromCart(item.cartDetailId).subscribe({
      next: () => {
        this.cartItems = this.cartItems.filter(ci => ci.cartDetailId !== item.cartDetailId);
        this.details.products = this.cartItems;
        this.details.total = this.getTotalPrice();
        this.cartCount = this.cartItems.length;
        alert('Item removed from cart!');
      },
      error: (err) => {
        // ⚡ if backend sends 204, Angular sometimes puts it in error
        if (err.status === 200 || err.status === 204) {
          this.cartItems = this.cartItems.filter(ci => ci.cartDetailId !== item.cartDetailId);
          this.details.products = this.cartItems;
          this.details.total = this.getTotalPrice();
          this.cartCount = this.cartItems.length;
          alert('Item removed from cart!');
        } else {
          console.error('Error removing item', err);
          alert('Failed to remove item.');
        }
      }
    });
  }
}


  incrementQuantity(item: any) {
    if (item.quantity < (item.product?.stock || 10)) {
      item.quantity++;
      this.details.total = this.getTotalPrice();
    }
  }

  decrementQuantity(item: any) {
    if (item.quantity > 1) {
      item.quantity--;
      this.details.total = this.getTotalPrice();
    }
  }

  goToCheckout(): void {
  if (!this.authService.isLoggedIn()) {
    alert('Please login to checkout!');
    this.router.navigate(['/login']);
    return;
  }

  if (this.cartItems.length === 0) {
    alert('Cart is empty!');
    return;
  }

  // ✅ Include price also
  const items = this.cartItems.map(item => ({
    productId: item.product?.productId || item.productId,
    name: item.product?.name || item.name || 'Product',
    price: item.product?.price || item.price || 0,
    quantity: item.quantity,
    color: item.color || '',
    size: item.size || ''
  }));

  const total_price = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  this.buyNowService.setOrderData({
    user_id: Number(this.authService.getUserId()),
    items: items,   // ✅ now price included
    total_price: total_price,
    address: '' 
  });

  this.router.navigate(['/address-select']);
}


getTotalPrice(): number {
  return this.cartItems.reduce((total, item) => {
    // base price: fallback from product or item
    const basePrice = item.product?.price || item.price || 0;

    // discount percentage
    const discount = item.product?.discount || 0;

    // final price after discount
    const finalPrice = basePrice - (basePrice * discount / 100);

    // subtotal for this item
    const subtotal = finalPrice * (item.quantity || 1);

    return total + subtotal;
  }, 0);
}





}
