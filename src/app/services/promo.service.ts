import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PromoCode {
  promoCodeId?: number; // ✅ Needed for delete
  promoName: string;
  couponAmount: number;
  minOrderAmount?: number;
  startDate: any;
  expiryDate: any;
  productId?: number; // used when creating promo

  // ✅ Add this to match backend response
  product?: {
    productId: number;
    name: string;
  };
}


@Injectable({
  providedIn: 'root'
})
export class PromoService {
  private baseUrl = `${environment.apiUrl}/api/promo`;


  constructor(private http: HttpClient) {}

  createPromo(promo: PromoCode): Observable<PromoCode> {
    return this.http.post<PromoCode>(`${this.baseUrl}/create`, promo);
  }

  getAllPromos(): Observable<PromoCode[]> {
    return this.http.get<PromoCode[]>(this.baseUrl);
  }

  deletePromo(id: number): Observable<any> {
  return this.http.delete(`${this.baseUrl}/admin/promo/delete/${id}`, { responseType: 'text' });
}


  validatePromo(promoName: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.baseUrl}/validate/${promoName}`);
  }

  // 🔥 FIX: Order changed -> promoName first, then totalAmount
  applyPromoCode(code: string, amount: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/apply`, {
      code,
      amount
    });
  }

  
applyPromoDirect(code: string, amount: number, productId?: number): Observable<any> {
  return this.http.post<any>(`${this.baseUrl}/apply-direct`, {
    promoName: code,
    totalAmount: amount,
    productId: productId
  });
}

 // ✅ Add this method for full cart promo
  applyPromoCart(code: string, productIds: number[], totalAmount: number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/apply-cart`, {
      promoName: code,
      productIds: productIds,
      totalAmount: totalAmount
    });
  }
}
