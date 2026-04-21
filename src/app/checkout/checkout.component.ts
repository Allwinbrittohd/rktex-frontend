import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { OrderService } from '../services/order.service';
import { BuyNowService } from '../services/buynow.service';
import { AuthService } from '../auth/auth.service';
import { PromoService } from '../services/promo.service';
import { CheckoutService } from '../services/checkout.service';
import { environment } from '../../environments/environment';


declare var Razorpay: any;

interface Address {
  fullName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  mobileNumber: string;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.component.html'
})
export class CheckoutComponent implements OnInit {

  userId: number | null = null;
  productIds: number[] = [];
  totalAmount: number = 0;
  deliveryAddress: Address = {
    fullName: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    mobileNumber: ''
  };
  promoCode: string = '';
  message: string = '';
  cartItems: any[] = [];
  promoApplied: boolean = false;  // 👈 add at class level
discountAmount: number = 0;     // 👈 store discount for message
promoVisible: boolean = false;  // controls whether input box is visible



  constructor(
    private orderService: OrderService,
    private buyNowService: BuyNowService,
    private authService: AuthService,
    private promoService: PromoService,
    private checkoutService: CheckoutService,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
  const userIdStr = this.authService.getUserId();
  this.userId = userIdStr ? Number(userIdStr) : null;

  const data = this.buyNowService.getOrderData();
  if (data) {
    // ✅ Set totalAmount based on source
    if (data.total_price !== undefined) {
      // Buy Now flow
      this.totalAmount = data.total_price;
    } else if (data.totalAmount !== undefined) {
      // Cart checkout
      this.totalAmount = data.totalAmount;
    } else {
      this.totalAmount = 0;
    }

    // ✅ Normalize cartItems
    this.cartItems = (data.items || []).map((item: any) => ({
      productId: item.productId || item.product_id,
      name: item.name || item.product_name || 'Product',
      price: item.price || item.product_price || 0,
      quantity: item.quantity || 1,
      color: item.color || '',
      size: item.size || ''
    }));

    // ✅ Extract productIds
    this.productIds = this.cartItems.map(i => i.productId);

    if (typeof data.deliveryAddress === 'object') {
      this.deliveryAddress = data.deliveryAddress;
    }

    if (this.cartItems.length > 0) {
      this.checkoutService.setSelectedProduct(this.cartItems[0]);
    }
  } else {
    this.message = 'No order data found!';
  }
}



  // ===================== COD =====================
 placeOrderCOD(): void {
  if (!this.userId) {
    this.message = 'User not logged in!';
    return;
  }

  if (!this.deliveryAddress || !this.deliveryAddress.mobileNumber) {
    this.message = 'Please enter mobile number!';
    return;
  }

  // ✅ Prepare address string
  const addressString = `${this.deliveryAddress.fullName}, ${this.deliveryAddress.street}, ${this.deliveryAddress.city}, ${this.deliveryAddress.state} - ${this.deliveryAddress.postalCode}, ${this.deliveryAddress.country}`;

  // ✅ Prepare items array for backend
  const orderData = {
    userId: this.userId,
    totalAmount: this.totalAmount,
    deliveryAddress: addressString,
    mobileNumber: this.deliveryAddress.mobileNumber,
    paymentMethod: 'COD',
    items: this.cartItems.map(item => ({
      productId: item.productId,
      color: item.color || '',
      size: item.size || '',
      quantity: item.quantity || 1
    }))
  };

  // ✅ Call backend
  this.orderService.placeCodOrder(orderData).subscribe({
    next: () => {
      this.message = 'Order placed successfully!';
      // ✅ Show popup after success
      if (confirm("🎉 Order placed successfully!\n\nDo you want to continue shopping?")) {
        this.router.navigate(['/products']); // redirect to products page
      } else {
        this.router.navigate(['/orders']); // or go to orders page
      }
    },
    error: (err) => {
      console.error(err);
      this.message = err.error?.message || 'Failed to place order!';
    }
  });
}


  // ===================== Razorpay Payment =====================
  payWithRazorpay(): void {
    if (!this.totalAmount || !this.deliveryAddress?.mobileNumber) {
      this.message = "Total or mobile number missing!"; return;
    }

    this.http.post<any>(`${environment.apiUrl}/api/payment/razorpay-order?amount=${this.totalAmount}`, {}).subscribe({
      next: (res: any) => {
        if (!res.id) { this.message = "Payment initiation failed!"; return; }

        const options: any = {
          key: 'rzp_test_R81epQNNh0gSYv',
          amount: this.totalAmount * 100,
          currency: 'INR',
          order_id: res.id,
          name: 'R.K. Tex',
          description: 'Order Payment',
          handler: (response: any) => this.placeOrderOnline(response),
          prefill: { name: this.deliveryAddress.fullName, contact: this.deliveryAddress.mobileNumber },
          theme: { color: '#007bff' }
        };

        const rzp = new Razorpay(options);
        rzp.open();
      },
      error: () => { this.message = 'Failed to initiate Razorpay payment.'; }
    });
  }

  // ===================== Online Order =====================
orderPlaced: boolean = false; // 👈 add this in class level

placeOrderOnline(response: any): void {
  if (this.orderPlaced) {
    console.warn("⚠️ Duplicate order prevented!");
    return; // 👈 stop if already placed
  }
  this.orderPlaced = true; // 👈 lock once placed

  if (!this.userId) { 
    this.message = 'User not logged in!'; 
    return; 
  }

  if (!this.cartItems || this.cartItems.length === 0) {
    this.message = 'No products selected for order!';
    return;
  }

  // ✅ Deduplicate items (remove repeated colors/sizes)
  const uniqueItems = Array.from(
    new Map(
      this.cartItems.map(item => [
        `${item.productId}-${item.color}-${item.size}`,
        {
          productId: item.productId,
          color: item.color || '',
          size: item.size || '',
          quantity: item.quantity || 1
        }
      ])
    ).values()
  );

  const orderData = {
    userId: this.userId,
    totalAmount: this.totalAmount,
    deliveryAddress: `${this.deliveryAddress.fullName}, ${this.deliveryAddress.street}, ${this.deliveryAddress.city}, ${this.deliveryAddress.state} - ${this.deliveryAddress.postalCode}, ${this.deliveryAddress.country}`,
    mobileNumber: this.deliveryAddress.mobileNumber,
    paymentMethod: 'ONLINE',
    razorpayPaymentId: response.razorpay_payment_id,
    razorpayOrderId: response.razorpay_order_id,
    razorpaySignature: response.razorpay_signature,
    items: uniqueItems
  };

  console.log('✅ Online Order Data:', orderData);

  this.orderService.placeOnlineOrder(orderData).subscribe({
    next: () => {
      this.message = 'Order placed successfully!';
      this.buyNowService.clearOrderData();

      if (confirm("🎉 Order placed successfully!\n\nDo you want to continue shopping?")) {
        this.router.navigate(['/products']);
      } else {
        this.router.navigate(['/orders']);
      }
    },
    error: (err) => {
      this.message = err.error?.message || 'Failed to save order!';
      console.error(err);
      this.orderPlaced = false; // 👈 reset flag if failed
    }
  });
}


  // ===================== Promo =====================
  applyPromo(): void {
  const code = this.promoCode.trim().toUpperCase();
  if (!code) { this.message = "Please enter a promo code!"; return; }

  let obs$;
  if (this.productIds.length > 1) {
    const products = this.productIds.length ? this.productIds : [0];
    obs$ = this.promoService.applyPromoCart(code, products, this.totalAmount);
  } else {
    const prodId = this.productIds[0] || 0;
    obs$ = this.promoService.applyPromoDirect(code, this.totalAmount, prodId);
  }

  obs$.subscribe({
    next: (res: any) => {
      console.log('Promo Response:', res); // debug
      if (res.statusCode === 200) {
        this.discountAmount = res.data;
        this.totalAmount = Math.max(0, this.totalAmount - this.discountAmount);
        this.promoApplied = true;
        this.message = `Promo applied! ₹${this.discountAmount} off.`;
      } else {
        this.message = res.message || 'Promo apply failed.';
      }
    },
    error: (err) => {
      console.error('Promo Error:', err);
      this.message = err.error?.message || 'Promo apply failed.';
    }
  });
}




  calculateTotal() {
  this.totalAmount = this.cartItems.reduce(
    (sum, item) => sum + (item.price * item.quantity),
    0
  );
}

}
