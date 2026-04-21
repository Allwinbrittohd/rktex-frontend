import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
 private baseOrderUrl = `${environment.apiUrl}/auth/orders`;
  private basePromoUrl = `${environment.apiUrl}/api/promo`;


  constructor(private http: HttpClient) {}

  private authHeaders() {
    return {
      headers: new HttpHeaders({
        'Authorization': 'Bearer ' + localStorage.getItem('token'),
        'Content-Type': 'application/json'
      })
    };
  }

  // ✅ COD order with productIds, totalAmount, and addressString
placeCodOrder(orderData: any): Observable<any> {
  return this.http.post(
    `${this.baseOrderUrl}/cod`,
    orderData,   // 👈 full object including items
    this.authHeaders()
  );
}



  placeCartOrder(cartId: number): Observable<any> {
    return this.http.post(
      `${this.baseOrderUrl}/create?cartId=${cartId}`,
      null,
      this.authHeaders()
    );
  }

  applyPromoCode(code: string, totalAmount: number): Observable<any> {
    let params = new HttpParams()
      .set('code', code)
      .set('totalAmount', totalAmount.toString());

    return this.http.get(`${this.baseOrderUrl}/apply-promo`, { ...this.authHeaders(), params });
  }

  applyPromoCodeToCart(cartId: number, promoName: string): Observable<any> {
    return this.http.post(
      `${this.basePromoUrl}/apply/${cartId}/${promoName}`,
      {},
      this.authHeaders()
    );
  }

  validatePromoCode(promoName: string): Observable<boolean> {
    return this.http.get<boolean>(
      `${this.basePromoUrl}/validate/${promoName}`,
      this.authHeaders()
    );
  }



  getAllOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseOrderUrl}/all`, this.authHeaders());
  }

  // ✅ Update order payment method
updateOrder(orderId: string, newPaymentMethod: string): Observable<any> {
    const params = new HttpParams().set('newPaymentMethod', newPaymentMethod);
    return this.http.put(`${this.baseOrderUrl}/${orderId}`, null, { params, ...this.authHeaders() });
  }

  deleteOrder(orderId: string): Observable<any> {
    return this.http.delete(`${this.baseOrderUrl}/${orderId}`, this.authHeaders());
  }

  getUserOrders(page: number, size: number): Observable<any> {
    return this.http.get<any>(
      `${this.baseOrderUrl}/user?page=${page}&size=${size}`,
      this.authHeaders()
    );
  }


  


  // ✅ Online order API
  // order.service.ts
placeOnlineOrder(orderData: any) {
  return this.http.post<any>(
    `${environment.apiUrl}/auth/orders/online`,
    orderData,
    this.authHeaders()  // include token headers
  );
}
}
