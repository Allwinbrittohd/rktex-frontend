import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AddressService {
 private baseUrl = `${environment.apiUrl}/auth/userprofile/addresses`;


  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token'); // JWT token
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    });
  }

  // Add Address
  addAddress(userId: number, address: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/${userId}`, address, {
      headers: this.getHeaders()
    });
  }

  // Get All User Addresses
  getUserAddresses(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/user/${userId}`, {
      headers: this.getHeaders()
    });
  }

  // Update Address
  updateAddress(addressId: number, address: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/${addressId}`, address, {
      headers: this.getHeaders()
    });
  }

  // Delete Address
  deleteAddress(addressId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${addressId}`, {
      headers: this.getHeaders()
    });
  }
}
