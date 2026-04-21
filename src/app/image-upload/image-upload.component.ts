import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-image-upload',
  templateUrl: './image-upload.component.html'
})
export class ImageUploadComponent {
  selectedImage: File | null = null;
  uploadedImageUrl: string = '';
  errorMsg: string = '';

  constructor(private http: HttpClient) {}

  onImageSelected(event: any): void {
    this.selectedImage = event.target.files[0];
    this.errorMsg = '';
  }

  uploadImage(): void {
    if (!this.selectedImage) {
      this.errorMsg = '❌ Please select an image first!';
      return;
    }

    const formData = new FormData();
    formData.append('image', this.selectedImage);

    // Console-la token check
    console.log('Saved token:', localStorage.getItem('token'));

    // Product upload request
    this.http.post<any>(`${environment.apiUrl}/product/images/upload`, formData)

      .subscribe({
        next: (response) => {
          this.uploadedImageUrl = response.imageUrl;
          this.errorMsg = '';
          console.log('Upload response:', response);
        },
        error: (err) => {
          this.errorMsg = '❌ Image upload failed';
          console.error('Upload error:', err);
        }
      });
  }
}
