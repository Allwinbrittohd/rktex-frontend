import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class BuyNowService {
  private orderData: any = {
    products: [],
    totalAmount: 0,
    deliveryAddress: null
    
  };

  setOrderData(data: any) {
    this.orderData = { ...this.orderData, ...data };
  }

  getOrderData() {
    return this.orderData;
  }

  clearOrderData() {
    this.orderData = {
      products: [],
      totalAmount: 0,
      deliveryAddress: null
    };
  }
}
