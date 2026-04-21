import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ReviewRequest } from './product-review.service';

export interface Product {
  productId: number;
  name: string;
  description?: string;
  about?: string;
  imageUrl?: string;
  images?: string[];
  mrp: number;
  discount: number;
  stock: number;
    reviews?: { rating: number; reviewText: string; userName?: string }[]; // ⭐
  color?: string;
  size?: string;
  colors?: string[];
  sizes?: string[];
  attributes?: { attributeName: string; attributeValue: string }[];
  averageRating?: number;
  reviewCount?: number;
  isInWishlist?: boolean;
}

export interface Review {
  user: string;
  rating: number;
  comment: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private baseUrl = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) {}


getImageUrl(path: string | null | undefined): string {
  if (!path) return `${environment.apiUrl}/uploads/no-image.png`;

  if (path.startsWith('http')) return path;

  return `${environment.apiUrl}/uploads/${path}`;
}





  // Add new product
  addProduct(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}`, formData);
  }

  // Get all products
  getAllProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}/all`);
  }

  // Get single product by ID
  getProductById(productId: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${productId}`);
  }

  // Update product
  updateProduct(productId: number, product: FormData): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${productId}`, product);
  }

  // Delete product
  deleteProduct(productId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${productId}`);
  }

  // Update stock
  updateStock(productId: number, newStock: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/${productId}/stock?newStock=${newStock}`, {});
  }

  // Get average rating
  getAverageRating(productId: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/${productId}/average-rating`);
  }

  // Add review
  addReview(productId: number, review: ReviewRequest): Observable<any> {
    return this.http.post(`${this.baseUrl}/${productId}/reviews`, review);
  }
}
