export interface User {
  id: string;
  fullName: string;
  username: string;
  phone: string;
  role: "OWNER" | "STAFF" | "VIP_CLIENT";
  address: string;
}

export interface Product {
  id: string;
  name: string;
  activeIngredient: string;
  category: string;
  manufacturer: string;
  price: number;
  stock: number;
  imageUrl?: string;
  createdAt: string;
}

export interface OrderItemPayload {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: Product;
}

export interface Order {
  id: string;
  totalPrice: number;
  deliveryPrice: number;
  deliveryType: "SCHEDULED" | "NOW" | null;
  deliveryTimeSlot: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
  items: OrderItem[];
  user?: User;
}
