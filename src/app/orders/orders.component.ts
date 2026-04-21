import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../services/order.service';

export interface OrderItem {
  productId: number;
  productName: string;
  imageUrl: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
}

export interface Order {
  orderId: number;
  status: string;
  totalAmount: number;
  paymentMethod: string;
  items: OrderItem[];   // ✅ always lowercase here
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.component.html'
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  page = 0;
  size = 5;
  totalPages = 1;

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders() {
    this.orderService.getUserOrders(this.page, this.size).subscribe((res: any) => {
      this.orders = (res.content || []).map((o: any) => ({
        ...o,
        items: o.Items || []   // ✅ normalize here
      }));
      this.totalPages = res.totalPages || 1;
    });
  }

  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.loadOrders();
    }
  }

  prevPage() {
    if (this.page > 0) {
      this.page--;
      this.loadOrders();
    }
  }
}
