// src/app/models/product.model.ts
export interface Product {
  productId: number;
  name: string;
  description?: string;
  about?: string;

  // Images
  imageUrl?: string;
  images?: string[];

  // Pricing
  mrp: number;
  discount: number;
  price?: number;

  // Stock
  stock: number;

  // Variants
  color?: string;
  size?: string;
  colors?: string[];
  sizes?: string[];

  // Reviews
  reviews?: { user: string; rating: number; comment: string }[];
  averageRating?: number;
  reviewCount?: number;
  isInWishlist?: boolean;

  // Extra attributes
  attributes?: { attributeName: string; attributeValue: string }[];
}

export interface Review {
  user: string;
  rating: number;
  comment: string;
}
