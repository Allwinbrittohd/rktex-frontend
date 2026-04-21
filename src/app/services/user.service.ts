// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable } from 'rxjs';

// @Injectable({
//   providedIn: 'root'
// })
// export class UserService {

//   private baseUrl = 'http://13.48.149.214:8080/auth';
//  // change if your backend URL is different

//   constructor(private http: HttpClient) {}

//   login(payload: any): Observable<any> {
//     return this.http.post(`${this.baseUrl}/login`, {
//       email: payload.email,
//       password: payload.password
//     });
//   }

//   signup(payload: any): Observable<any> {
//     return this.http.post(`${this.baseUrl}/signup`, payload);
//   }
// }
