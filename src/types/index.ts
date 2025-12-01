/**
 * Types TypeScript pour l'application
 */

// ============================================
// UTILISATEUR
// ============================================
export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: 'customer' | 'seller' | 'admin';
    isSeller: boolean;
    phone?: string;
    avatar?: string;
    isVerified: boolean;
    createdAt?:string;
    isActive?: boolean;
    lastLogin?: string;
    sellerProfile?: SellerProfile;
}

export interface AuthResponse {
    status: 'success' | 'error';
    message: string;
    data?: {
        user: User;
        token: string;
    };
}
export interface UserPublic {
    firstName: string;
    lastName: string;
    publicId: string;
}
// ============================================
// VENDEUR
// ============================================
export interface SellerProfile {
    id: string;
    userId: string;
    shopName: string;
    shopSlug: string;
    description: string;
    shopLogo?: string;
    shopBanner?: string;
    rating: number;
    totalReviews: number;
    totalProducts: number;
    totalOrders: number;
    status: 'active' | 'inactive' | 'suspended' | 'pending';
    categories: string[];
    verified: boolean;
}

// ============================================
// PRODUIT
// ============================================
export interface ProductImage {
    url: string;
    alt?: string;
    isPrimary: boolean;
}

export interface ProductVariant {
    name: string;
    values: Array<{
        value: string;
        stock: number;
        price?: number;
    }>;
}

export interface Product {
    _id: string;
    name: string;
    slug: string;
    sku: string;
    description: string;
    price: number;
    discountPrice?: number;
    discount?: number;
    category: string;
    subCategory?: string;
    images: ProductImage[];
    stock: number;
    rating: number;
    totalReviews: number;
    soldCount: number;
    status: 'active' | 'inactive' | 'draft' | 'archived';
    visibility: 'public' | 'private' | 'unlisted';
    sellerId: User;
    variants?: ProductVariant[];
    specifications?: Array<{ key: string; value: string }>;
    returnable: boolean;
    returnPeriodDays: number;
    createdAt: string;
    updatedAt: string;
}

export interface ProductFilters {
    category?: string;
    page?: number;
    limit?: number;
    search?: string;
    sort?: string;
}

// ============================================
// PANIER
// ============================================
export interface CartItem {
    productId: string;
    product?: Product;
    quantity: number;
    selectedVariants?: Array<{ name: string; value: string }>;
}

export interface Cart {
    items: CartItem[];
    subtotal: number;
    shippingCost: number;
    taxAmount: number;
    discount: number;
    totalAmount: number;
}

// ============================================
// COMMANDE
// ============================================
export interface OrderItem {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    discount: number;
    subtotal: number;
}

export interface ShippingAddress {
    firstName: string;
    lastName: string;
    street: string;
    city: string;
    postalCode: string;
    country: string;
    phone: string;
    email: string;
    instructions?: string;
}

export interface Order {
    _id: string;
    orderNumber: string;
    userId: string | UserPublic;
    sellerId: string;
    items: OrderItem[];
    subtotal: number;
    shippingCost: number;
    taxAmount: number;
    discount: number;
    totalAmount: number;
    status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded' | 'failed';
    paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded';
    paymentMethod: 'credit_card' | 'debit_card' | 'paypal' | 'bank_transfer' | 'mobile_money';
    shippingAddress: ShippingAddress;
    trackingNumber?: string;
    createdAt: string;
    updatedAt: string;
}

// ============================================
// AVIS
// ============================================
export interface Review {
    id: string;
    type: 'product' | 'seller';
    rating: number;
    title: string;
    comment: string;
    userId: string;
    productId?: string;
    sellerId?: string;
    verifiedPurchase: boolean;
    helpfulCount: number;
    createdAt: string;
}

// ============================================
// PAGINATION
// ============================================
export interface PaginatedResponse<T> {
    status: 'success' | 'error';
    data: {
        items: T[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    };
}

// ============================================
// RÉPONSE API GÉNÉRIQUE
// ============================================
export interface ApiResponse<T = any> {
    status: 'success' | 'error';
    message?: string;
    data?: T;
    errors?: any[];
}

// ============================================
// CONTEXT AUTH
// ============================================
export interface AuthContextType {
    user: User | null;
    token: string | null;
    loading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
    logout: () => void;
    updateUser: (user: User) => void;
}