import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PromoCode, PromoService } from '../services/promo.service';
import { ProductService } from '../services/product.service';
import { AuthService } from '../auth/auth.service';


@Component({
  selector: 'app-admin-promo-code',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="promo-container">
      <h2>Create Promo Code</h2>
      
      <form (submit)="createPromo(); $event.preventDefault()">
        <div class="form-group">
          <label>Promo Code Name:</label>
          <input [(ngModel)]="promoName" name="promoName" required placeholder="Enter code name" />
        </div>

        <div class="form-group">
          <label>Discount %:</label>
          <input type="number" [(ngModel)]="discountPercent" name="discountPercent" required placeholder="Enter discount %" />
        </div>

        <div class="form-group">
          <label>Start Date:</label>
          <input type="date" [(ngModel)]="startDate" name="startDate" required />
        </div>

        <div class="form-group">
          <label>Expiry Date:</label>
          <input type="date" [(ngModel)]="expiryDate" name="expiryDate" required />
        </div>

        <div class="form-group">
          <label>Product:</label>
          <select [(ngModel)]="productId" name="productId" required>
            <option *ngFor="let p of products" [value]="p.productId">{{ p.name }}</option>
          </select>
        </div>

        <button type="submit" class="btn">Create Promo</button>
      </form>

      <p class="message">{{ message }}</p>

      <h3>Existing Promo Codes</h3>
      <ul class="promo-list">
  <li *ngFor="let promo of promoCodes">
    <div class="promo-box">
      <div class="promo-header">
        <strong>{{ promo.promoName }}</strong> - {{ promo.couponAmount }}% OFF
      </div>
      <div class="promo-details">
        Valid: {{ promo.startDate | date:'mediumDate' }} → {{ promo.expiryDate | date:'mediumDate' }}
      </div>
      <div class="promo-product">
        Product: {{ promo.product?.name }} (ID: {{ promo.product?.productId }})
      </div>
      <button (click)="deletePromo(promo.promoCodeId)" class="delete-btn">Delete</button>
    </div>
  </li>
</ul>


    </div>
  `,
  styles: [`
    .promo-container {
      max-width: 600px;
      margin: 20px auto;
      padding: 20px;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      background-color: #f9f9f9;
      font-family: Arial, sans-serif;
    }

    h2, h3 {
      text-align: center;
      color: #007bff;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 15px;
      margin-bottom: 20px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    label {
      font-weight: bold;
      margin-bottom: 5px;
    }

    input, select {
      padding: 8px 10px;
      border-radius: 5px;
      border: 1px solid #ccc;
      font-size: 14px;
    }

    .btn {
      background-color: #007bff;
      color: white;
      padding: 10px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 16px;
      transition: 0.3s;
    }

    .btn:hover {
      background-color: #0056b3;
    }

    .delete-btn {
      background-color: red;
      color: white;
      border: none;
      padding: 5px 10px;
      margin-left: 10px;
      border-radius: 5px;
      cursor: pointer;
      display: inline-block;
    }

    .delete-btn:hover {
      background-color: darkred;
    }

    .message {
      color: green;
      text-align: center;
      font-weight: bold;
      margin-bottom: 20px;
    }

    .promo-list {
      list-style: none;
      padding-left: 0;
    }

    .promo-list li {
      background-color: #e9ecef;
      padding: 10px;
      border-radius: 5px;
      margin-bottom: 10px;
      font-size: 14px;
    }
  `]
})
export class AdminPromoCodeComponent {
  promoName = '';
  discountPercent = 0;
  startDate = '';
  expiryDate = '';
  productId: number | null = null;
  message = '';
  promoCodes: PromoCode[] = [];
  products: any[] = [];

  constructor(private promoService: PromoService, private productService: ProductService, private authService: AuthService) {}

  ngOnInit() {
    this.loadPromoCodes();
    this.loadProducts();
  }

  loadProducts() {
    this.productService.getAllProducts().subscribe({
      next: (res) => this.products = res,
      error: (err) => console.error('Error fetching products', err)
    });
  }

  loadPromoCodes() {
    this.promoService.getAllPromos().subscribe({
      next: (codes) => this.promoCodes = codes,
      error: (err) => console.error('Error fetching promo codes', err)
    });
  }

  createPromo() {
    if (!this.productId) {
      this.message = 'Please select a product.';
      return;
    }

    const promo: PromoCode = {
      promoName: this.promoName,
      couponAmount: this.discountPercent,
      startDate: this.startDate,
      expiryDate: this.expiryDate,
      productId: this.productId
    };

    this.promoService.createPromo(promo).subscribe({
      next: () => {
        this.message = 'Promo code created successfully!';
        this.promoName = '';
        this.discountPercent = 0;
        this.startDate = '';
        this.expiryDate = '';
        this.productId = null;
        this.loadPromoCodes();
      },
      error: (err) => {
        this.message = 'Failed to create promo code: ' + err.error?.message;
      }
    });
  }

  deletePromo(id?: number) {
  if (!id) return;
  this.promoService.deletePromo(id).subscribe({
    next: () => {
      this.message = 'Promo code deleted successfully!';
      this.loadPromoCodes();
    },
    error: (err) => {
      this.message = 'Failed to delete promo: ' + err.error?.message;
    }
  });
}

}
