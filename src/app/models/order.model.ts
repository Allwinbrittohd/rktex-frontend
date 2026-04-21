export interface Order {
  id: number;
  userId: number;
  totalAmount: number;
  paymentStatus: string;
  createdAt: string;
  // add more fields as per your backend structure
}
