import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private baseUrl = `${environment.apiUrl}/user/wishlist`;


  constructor(private http: HttpClient) {}

  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  addToWishlist(productId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/add/${productId}`, {}, { headers: this.authHeaders() });
  }

  removeFromWishlist(productId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/remove/${productId}`, { headers: this.authHeaders() });
  }

  getWishlist(): Observable<any> {
    return this.http.get(this.baseUrl, { headers: this.authHeaders() });
  }
}
