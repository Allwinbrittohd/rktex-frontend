// src/app/services/product-review.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ReviewRequest {
  rating: number;
  reviewText: string;
}

@Injectable({ providedIn: 'root' })
export class ProductReviewService {
  private baseUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  // ✅ addReview with Authorization header
  addReview(productId: number, review: ReviewRequest): Observable<any> {
    const token = localStorage.getItem('token'); // or wherever you store JWT
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.post(`${this.baseUrl}/${productId}/reviews`, review, { headers });
  }

  getReviews(productId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${productId}/reviews`);
  }

  getAverageRating(productId: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/${productId}/average-rating`);
  }
}
