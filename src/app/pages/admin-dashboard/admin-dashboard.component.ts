import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../auth/auth.service';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './admin-dashboard.component.html',
})
export class AdminDashboardComponent implements OnInit {
  productForm: FormGroup;
  products: Product[] = [];
  editingProductId: number | null = null;
  imagePreview: string | null = null;
  selectedFile: File | null = null;

  availableColors: string[] = ['Red', 'Blue', 'Green', 'Black', 'White'];
  availableSizes: string[] = ['S', 'M', 'L', 'XL', 'XXL'];

  constructor(
    private fb: FormBuilder,
    public authService: AuthService,
    public productService: ProductService
  ) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      mrp: [0, Validators.required],
      discount: [0, Validators.required],
      description: ['', Validators.required],
      about: [''],
      stock: [0, Validators.required],
      colors: [[]],
      sizes: [[]]
    });
  }

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.productService.getAllProducts().subscribe((res: any) => {
      this.products = res.map((p: any) => {
        const colorAttr = p.attributes?.filter((a: any) => a.attributeName.toLowerCase() === 'color')
                          .map((a: any) => a.attributeValue);
        const sizeAttr = p.attributes?.filter((a: any) => a.attributeName.toLowerCase() === 'size')
                          .map((a: any) => a.attributeValue);
        return { ...p, colors: colorAttr || [], sizes: sizeAttr || [] };
      });
    });
  }

  refreshProducts() {
    this.loadProducts(); // Stock update reflection
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    this.selectedFile = file;

    const reader = new FileReader();
    reader.onload = () => this.imagePreview = reader.result as string;
    reader.readAsDataURL(file);
  }

  onColorChange(event: any) {
    const selected = this.productForm.value.colors || [];
    if (event.target.checked) {
      this.productForm.patchValue({ colors: [...selected, event.target.value] });
    } else {
      this.productForm.patchValue({ colors: selected.filter((c: string) => c !== event.target.value) });
    }
  }

  onSizeChange(event: any) {
    const selected = this.productForm.value.sizes || [];
    if (event.target.checked) {
      this.productForm.patchValue({ sizes: [...selected, event.target.value] });
    } else {
      this.productForm.patchValue({ sizes: selected.filter((s: string) => s !== event.target.value) });
    }
  }

  onSubmit() {
    const formData = new FormData();
    formData.append('name', this.productForm.value.name);
    formData.append('mrp', this.productForm.value.mrp);
    formData.append('discount', this.productForm.value.discount);
    formData.append('description', this.productForm.value.description);
    formData.append('about', this.productForm.value.about);
    formData.append('stock', this.productForm.value.stock);
    if (this.selectedFile) formData.append('image', this.selectedFile);

    const attributes: any[] = [];
    if (this.productForm.value.colors?.length > 0) {
      this.productForm.value.colors.forEach((c: string) => {
        attributes.push({ attributeName: 'color', attributeValue: c });
      });
    }
    if (this.productForm.value.sizes?.length > 0) {
      this.productForm.value.sizes.forEach((s: string) => {
        attributes.push({ attributeName: 'size', attributeValue: s });
      });
    }
    if (attributes.length > 0) {
      formData.append('attributes', JSON.stringify(attributes));
    }

    if (this.editingProductId) {
      this.productService.updateProduct(this.editingProductId, formData).subscribe(() => {
        alert('✅ Product updated!');
        this.resetForm();
        this.refreshProducts(); // 🔥 Stock refresh
      });
    } else {
      this.productService.addProduct(formData).subscribe(() => {
        alert('✅ Product added!');
        this.resetForm();
        this.refreshProducts(); // 🔥 Stock refresh
      });
    }
  }

  editProduct(product: Product) {
    this.editingProductId = product.productId;
    this.productForm.patchValue({
      name: product.name,
      mrp: product.mrp,
      discount: product.discount,
      description: product.description,
      about: product.about,
      stock: product.stock,
      colors: product.colors || [],
      sizes: product.sizes || []
    });
    this.imagePreview = product.imageUrl ?? null;
  }

  deleteProduct(productId: number) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(productId).subscribe(() => {
        alert('Product deleted successfully!');
        this.refreshProducts(); // 🔥 Stock refresh
      });
    }
  }

  resetForm() {
    this.productForm.reset();
    this.productForm.patchValue({ colors: [], sizes: [] });
    this.imagePreview = null;
    this.selectedFile = null;
    this.editingProductId = null;
  }

  getImageUrl(path: string | null | undefined): string {
    if (!path) return `${environment.apiUrl}/uploads/no-image.png`;
    return path.startsWith('http') ? path : `${environment.apiUrl}/uploads/${path}`;
  }

  onImageError(event: Event) {
    (event.target as HTMLImageElement).src = 'assets/no-image.png';
  }
}
