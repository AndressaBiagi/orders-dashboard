export interface OrderItem {
  product: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  _id: string;
  customer: string;
  items: OrderItem[];
  total: number;
  status: 'Pendente' | 'Processado';
  createdAt: string;
}

export interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data: T;
  error?: string;
  count?: number;
}
