export type UserRole = 'client' | 'admin' | 'vendor';

export type AuthUser = {
  sub: string;
  email: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
  country?: string | null;
  phone?: string | null;
  addresses?: UserAddress[];
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
};

export type PaginationMeta = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type PaginatedResult<T> = {
  data: T[];
  meta: PaginationMeta;
};

export type ProductCategory = string;
export type ProductFamily = 'solar' | 'agricultural' | 'plumbing' | 'electricity';

export type ProductSpec = {
  label: string;
  value: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  category: ProductCategory;
  family: ProductFamily;
  price: number;
  wattage: number;
  stock: number;
  image: string | null;
  pdfUrl: string | null;
  specs: ProductSpec[];
  isApproved: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  category?: ProductCategory;
  family?: ProductFamily;
  minWattage?: number;
  maxPrice?: number;
};

export type ProductPayload = {
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  wattage: number;
  stock: number;
  imageUrl?: string;
  pdfUrl?: string;
  specs?: ProductSpec[];
};

export type Realisation = {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  publicId: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type RealisationPayload = {
  title: string;
  description: string;
  videoUrl: string;
  publicId?: string;
  isPublished?: boolean;
};

export type RealisationQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
};

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type OrderItem = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
};

export type OrderCustomer = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  phone: string | null;
  country?: string | null;
};

export type Order = {
  id: string;
  customerId: string;
  customer: OrderCustomer | null;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  shippingAddress: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PaymentProviderCode = 'bank-transfer' | 'orange-money' | 'wave';

export type PaymentInitiationResult = {
  provider: PaymentProviderCode | string;
  label: string;
  amount: number;
  currency: string;
  status: string;
  paymentReference: string;
  providerReference?: string | null;
  checkoutUrl?: string | null;
  instructions?: string | null;
  expiresAt?: string | null;
  orderId: string;
  orderPaymentStatus: string;
};

export type PaymentTransaction = {
  id: string;
  reference: string;
  provider: string;
  status: string;
  amount: number;
  currency: string;
  orderId: string;
  checkoutUrl?: string | null;
  instructions?: string | null;
  createdAt: string;
  order?: Order | null;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
};

export type OrderQueryParams = {
  page?: number;
  limit?: number;
};

export type CreateOrderPayload = {
  items: Array<{ productId: string; quantity: number }>;
  paymentMethod: string;
  shippingAddress?: string;
};

export type UserProfile = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  country: string | null;
  phone: string | null;
  addresses: UserAddress[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UserAddress = {
  id?: string;
  label: string;
  line1: string;
  line2?: string;
  city?: string;
  region?: string;
  country?: string;
  phone?: string;
  isDefault?: boolean;
};

export type UserQueryParams = {
  page?: number;
  limit?: number;
};

export type UpdateProfilePayload = {
  firstName?: string;
  lastName?: string;
  country?: string;
  phone?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: 'client';
  country?: string;
  phone?: string;
};

export type ReviewAuthor = {
  id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
};

export type Review = {
  id: string;
  productId: string;
  authorId: string;
  author: ReviewAuthor | null;
  rating: number;
  comment: string;
  createdAt: string;
};

export type ReviewPayload = {
  rating: number;
  comment: string;
};
