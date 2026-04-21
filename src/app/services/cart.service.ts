import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CartService {
  private baseUrl = `${environment.apiUrl}/cart`;

  // 🔑 holds current cart count
  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable(); // expose as observable

  constructor(private http: HttpClient) {}
  

  // Add item to cart (only quantity, no color/size for now)
 addToCart(
  userId: number,
  productId: number,
  quantity: number,
  color: string,
  size: string
) {
  return this.http.post(`${this.baseUrl}/add`, {
    user_id: userId,          // <-- change here
    product_id: productId,  
    quantity,
    color,
    size
  });
}


  // Remove item from cart
  removeFromCart(cartItemId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/remove/${cartItemId}`);
  }

  // Get active cart details
  getActiveCartDetails(userId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/user/${userId}/active/details`);
  }

  // Get all cart items
  getCartItems(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/user/${userId}`);
  }

  // 🔑 update cart count globally
  // 🔑 update cart count globally
refreshCartCount(userId: number): void {
  this.getActiveCartDetails(userId).subscribe({
    next: (details: any) => {
      // backend la products illa items nu varalama? safe handle
      const list = details?.products || details?.items || [];
      const totalQty = list.reduce(
        (sum: number, p: any) => sum + (p.quantity || 0),
        0
      );
      this.cartCountSubject.next(totalQty);
    },
    error: () => this.cartCountSubject.next(0)
  });
}

}
