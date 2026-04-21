import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../auth/auth.service';

export interface OrderItem {
  productId: number;
  color: string;
  size: string;
  quantity: number;
}

export interface Order {
  orderId: string;
  userId: number;
  totalAmount: number;
  paymentMethod: string;
  deliveryAddress?: string;
  mobileNumber?: string;  
  formattedOrderDate?: string;
  status?: string;
  paymentId?: string;
  colorJson?: string;      // ✅ new
  sizeJson?: string;  
  items?: {
    productId: number;
    productName: string;
    quantity: number;
    price: number;
    size?: string;
    color?: string;
  }[];  // ✅ new// ✅ add items
}



@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-orders.component.html'
})
export class AdminOrdersComponent implements OnInit {
  orders: Order[] = [];

  constructor(private orderService: OrderService, public authService: AuthService,) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders() {
    this.orderService.getAllOrders().subscribe((res: any) => {
  this.orders = res.map((o: any) => ({
    ...o,
    color: o.colorJson || '',
    size: o.sizeJson || ''
  }));
});
this.orderService.getAllOrders().subscribe({
  next: (res: any[]) => {
    this.orders = res.map(o => ({
      ...o,
      items: o.items || []   // ✅ never undefined
    }));
    console.log("Orders loaded:", this.orders);
  },
  error: (err: any) => console.error('Failed to load orders', err)
});
  }

  updatePayment(orderId: string) {
  const newPaymentMethod = prompt('Enter new payment method (COD/ONLINE):');
  if (!newPaymentMethod) return;

  this.orderService.updateOrder(orderId, newPaymentMethod).subscribe({
    next: () => this.loadOrders(),
    error: (err: any) => console.error('Failed to update order', err)
  });
}

deleteOrder(orderId: string) {
  if (!confirm('Are you sure you want to delete this order?')) return;

  this.orderService.deleteOrder(orderId).subscribe({
    next: () => this.loadOrders(),
    error: (err: any) => console.error('Failed to delete order', err)
  });
}

} 
