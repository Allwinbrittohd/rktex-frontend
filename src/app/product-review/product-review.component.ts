import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductReviewService, ReviewRequest } from '../services/product-review.service';

@Component({
  selector: 'app-product-review',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-review.component.html'
})
export class ProductReviewComponent implements OnInit {
  @Input() productId!: number;

  newRating = 5;
  newReviewText = '';
  averageRating = 0;
  reviews: any[] = [];

  constructor(private reviewService: ProductReviewService) {}

  ngOnInit(): void {
    if (this.productId) {
      this.loadAverageRating();
      this.loadReviews();
    }
  }

  loadAverageRating(): void {
    this.reviewService.getAverageRating(this.productId).subscribe({
      next: (avg: number) => this.averageRating = avg,
      error: (err) => console.error(err)
    });
  }

  loadReviews(): void {
    this.reviewService.getReviews(this.productId).subscribe({
      next: (data) => this.reviews = data,
      error: (err) => console.error(err)
    });
  }

  submitReview(): void {
    if (!this.newReviewText.trim()) {
      alert('Please enter a review!');
      return;
    }

    const review: ReviewRequest = {
      rating: this.newRating,
      reviewText: this.newReviewText
    };

    this.reviewService.addReview(this.productId, review).subscribe({
      next: () => {
        alert('Review submitted!');
        this.newRating = 5;
        this.newReviewText = '';
        this.loadAverageRating();
        this.loadReviews();
      },
      error: (err) => console.error(err)
    });
  }
}
