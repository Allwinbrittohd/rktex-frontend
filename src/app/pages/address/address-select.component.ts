import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BuyNowService } from '../../services/buynow.service';

@Component({
  selector: 'app-address-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './address-select.component.html'
})
export class AddressSelectComponent {
  address = {
    fullName: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    isDefault: false,
  };

  constructor(private router: Router, private buyNowService: BuyNowService) {}

  placeOrder(): void {
  if (
    !this.address.fullName.trim() ||
    !this.address.street.trim() ||
    !this.address.city.trim() ||
    !this.address.state.trim() ||
    !this.address.postalCode.trim() ||
    !this.address.country.trim()
  ) {
    alert('Please fill all required fields.');
    return;
  }

  const orderData = this.buyNowService.getOrderData() || {};
  // ✅ Store as object, not string
  orderData.deliveryAddress = {
    fullName: this.address.fullName,
    street: this.address.street,
    city: this.address.city,
    state: this.address.state,
    postalCode: this.address.postalCode,
    country: this.address.country,
    mobileNumber: '' // will be filled in checkout
  };

  this.buyNowService.setOrderData(orderData);

  this.router.navigate(['/checkout']);
}

}
