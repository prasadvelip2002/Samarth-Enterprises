export type ProductType = "Machine" | "Beans" | "Premix" | "Accessory" | "WhiteLabel";
export type OrderStatus = "Pending" | "Confirmed" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
export type PaymentMethod = "COD" | "Razorpay" | "QuoteRequest";
export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded" | "QuoteRequested";
export type RentalDurationType = "Daily" | "Weekly" | "Monthly" | "Custom";
export type RentalRequestStatus = "New" | "Contacted" | "Approved" | "Active" | "Completed" | "Cancelled";
export type ServiceType = "Installation" | "Maintenance" | "Repair" | "PreventiveMaintenance" | "AMC" | "TechnicalSupport";
export type ServiceRequestStatus = "New" | "Assigned" | "InProgress" | "Completed" | "Cancelled";
export type AMCStatus = "Active" | "ExpiringSoon" | "Expired" | "Cancelled" | "PendingRenewal";
export type EnquiryStatus = "New" | "Contacted" | "FollowUp" | "Converted" | "Closed";
export type EnquiryType = "General" | "Product" | "Rental" | "Quote" | "Contact";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface UserProfile {
  id: string;
  customerId?: string;
  fullName: string;
  email: string;
  phone: string;
  companyName?: string;
  gstNumber?: string;
  roles: string[];
  isActive: boolean;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: UserProfile;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl?: string;
  parentCategoryId?: string;
  displayOrder: number;
  isActive: boolean;
  showOnHomepage: boolean;
  productCount: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string;
  logoUrl?: string;
  websiteUrl?: string;
  displayOrder: number;
  isActive: boolean;
  productCount: number;
}

export interface ProductImage {
  id: string;
  imageUrl: string;
  altText?: string;
  isPrimary: boolean;
  displayOrder: number;
}

export interface ProductSpec {
  id: string;
  specKey: string;
  specValue: string;
  displayOrder: number;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: string;
}

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  price: number;
  originalPrice?: number;
  discountPercentage: number;
  productType: ProductType;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  brandId: string;
  brandName: string;
  brandSlug: string;
  primaryImageUrl?: string;
  stockQuantity: number;
  inStock: boolean;
  isActive: boolean;
  isFeatured: boolean;
  isDemoSample: boolean;
  averageRating?: number;
  reviewCount: number;
}

export interface ProductDetail extends ProductSummary {
  description: string;
  features: string;
  lowStockThreshold: number;
  isPopular: boolean;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  images: ProductImage[];
  specifications: ProductSpec[];
  reviews: Review[];
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  productSku: string;
  imageUrl?: string;
  unitPrice: number;
  originalPrice?: number;
  quantity: number;
  lineTotal: number;
  availableStock: number;
}

export interface Cart {
  id: string;
  guestToken?: string;
  couponCode?: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingCharge: number;
  grandTotal: number;
  totalItems: number;
  items: CartItem[];
}

export interface WishlistItem {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  brandName: string;
  price: number;
  originalPrice?: number;
  discountPercentage: number;
  imageUrl?: string;
  inStock: boolean;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  productImageUrl?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface PaymentRecord {
  id: string;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingCharge: number;
  grandTotal: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  cancellationReason?: string;
  notes?: string;
  createdAt: string;
  items: OrderItem[];
  payments: PaymentRecord[];
}

export interface Rental {
  id: string;
  machineName: string;
  slug: string;
  brandId?: string;
  brandName?: string;
  categoryName: string;
  imageUrl?: string;
  description: string;
  features: string;
  dailyRate: number;
  weeklyRate: number;
  monthlyRate: number;
  customDurationNotes?: string;
  securityDeposit: number;
  isAvailable: boolean;
  availableUnits: number;
  displayOrder: number;
}

export interface RentalRequest {
  id: string;
  requestNumber: string;
  rentalId?: string;
  machineName?: string;
  customerName: string;
  businessName: string;
  mobileNumber: string;
  email: string;
  rentalDurationType: RentalDurationType;
  durationCount: number;
  startDate?: string;
  installationLocation: string;
  city: string;
  notes?: string;
  estimatedAmount: number;
  status: RentalRequestStatus;
  internalNotes?: string;
  createdAt: string;
}

export interface ServiceOffering {
  id: string;
  name: string;
  slug: string;
  serviceType: ServiceType;
  shortDescription: string;
  description: string;
  startingPrice?: number;
  durationEstimate?: string;
  isActive: boolean;
  displayOrder: number;
}

export interface ServiceRequest {
  id: string;
  ticketNumber: string;
  customerName: string;
  mobileNumber: string;
  email: string;
  machineBrand: string;
  machineModel: string;
  serialNumber?: string;
  serviceType: ServiceType;
  issueDescription: string;
  address: string;
  city: string;
  preferredServiceDate?: string;
  status: ServiceRequestStatus;
  internalNotes?: string;
  createdAt: string;
}

export interface AMCContract {
  id: string;
  contractNumber: string;
  customerName: string;
  businessName?: string;
  contactPhone: string;
  email: string;
  machineBrand: string;
  machineModel: string;
  serialNumber?: string;
  planName: string;
  startDate: string;
  endDate: string;
  contractAmount: number;
  visitsIncluded: number;
  visitsCompleted: number;
  status: AMCStatus;
  notes?: string;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  enquiryNumber: string;
  enquiryType: EnquiryType;
  productId?: string;
  name: string;
  companyName?: string;
  email: string;
  phone: string;
  city?: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  internalNotes?: string;
  createdAt: string;
}

export interface WhiteLabelRequest {
  id: string;
  requestNumber: string;
  companyName: string;
  contactPerson: string;
  mobileNumber: string;
  email: string;
  productType: string;
  expectedQuantity: string;
  packagingRequirements: string;
  additionalInformation?: string;
  status: EnquiryStatus;
  internalNotes?: string;
  createdAt: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  ctaText?: string;
  ctaLink?: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  placement: "Hero" | "Promo" | "Showcase" | "Category";
  displayOrder: number;
  isActive: boolean;
}

export interface WebsiteContent {
  id: string;
  sectionKey: string;
  title: string;
  subtitle?: string;
  content: string;
  metadataJson?: string;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  authorName: string;
  roleOrBusiness: string;
  city: string;
  quote: string;
  rating: number;
  isDemo: boolean;
  isActive: boolean;
  displayOrder: number;
}

export interface SiteSettings {
  businessName: string;
  tagline: string;
  instagramHandle: string;
  primaryPhone: string;
  secondaryPhone: string;
  whatsAppNumber: string;
  email: string;
  address: string;
  serviceLocations: string;
  codEnabled: boolean;
  taxPercentage: number;
  defaultShippingCharge: number;
  freeShippingThreshold: number;
  razorpayKeyId: string;
  razorpayConfigured: boolean;
}

export interface DashboardOverview {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  pendingOrders: number;
  activeRentals: number;
  pendingServiceRequests: number;
  newEnquiries: number;
  lowStockProductsCount: number;
  unreadNotificationsCount: number;
  monthlyRevenue: { month: string; revenue: number; ordersCount: number }[];
  ordersOverview: { status: string; count: number }[];
  topSellingProducts: { productId: string; productName: string; unitsSold: number; revenue: number }[];
  salesByCategory: { categoryName: string; revenue: number; unitsSold: number }[];
}

export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  categoryName: string;
  stockQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lowStockThreshold: number;
  isLowStock: boolean;
  warehouseLocation: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: "Percentage" | "Fixed";
  discountValue: number;
  minimumOrderAmount: number;
  maxDiscountAmount?: number;
  usageLimit: number;
  usedCount: number;
  expiresAt?: string;
  isActive: boolean;
}
