export interface CartDto {
  cartId: number;
  cartDetailsId: number;
  userId: number;
  productId: number;
  productName: string;
  quantity: number;
  totalPrice: number;
  status: string;
  promoName?: string;
}
