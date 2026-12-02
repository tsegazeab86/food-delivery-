import type {
  AppNotification,
  AuthSession,
  FoodCategory,
  LoyaltyTransaction,
  MenuItem,
  Order,
  OrderStatus,
  PartnerApplication,
  PlatformAnalytics,
  PromoCode,
  Restaurant,
  Review,
  RiderProfile,
  SavedAddress,
  SupportInquiry,
  UserProfile,
  UserRole,
} from '../types/quickbite';

/**
 * REST API Service Layer
 * Connected to same-origin Express REST API (`/api/*`) or `VITE_API_BASE_URL`.
 * Auth tokens are held strictly in memory and sent via `Authorization: Bearer <token>`.
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  requiresBackendIntegration?: boolean;
}

async function requestJson<T>(path: string, options: RequestInit = {}): Promise<ApiResult<T>> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryToken) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
      return {
        ok: false,
        error: payload?.error || `Request failed (${response.status})`,
      };
    }
    return { ok: true, data: payload as T };
  } catch {
    return {
      ok: false,
      error: 'Backend REST API unreachable. Running in local fallback mode.',
      requiresBackendIntegration: true,
    };
  }
}

export const BACKEND_API_ENDPOINTS = [
  { method: 'GET', path: '/api/health', access: 'Public' },
  { method: 'GET', path: '/api/bootstrap', access: 'Public' },
  { method: 'POST', path: '/api/auth/register', access: 'Public (Customer)' },
  { method: 'POST', path: '/api/auth/login', access: 'Public -> Returns Signed Token' },
  { method: 'POST', path: '/api/auth/preview', access: 'Preview Role Switcher' },
  { method: 'POST', path: '/api/auth/forgot-password', access: 'Public' },
  { method: 'PUT', path: '/api/auth/profile', access: 'Authenticated' },
  { method: 'GET', path: '/api/restaurants', access: 'Public' },
  { method: 'POST', path: '/api/orders', access: 'Public / Authenticated' },
  { method: 'POST', path: '/api/reviews', access: 'Public / Customer' },
  { method: 'POST', path: '/api/promos/validate', access: 'Public' },
  { method: 'GET', path: '/api/loyalty', access: 'Customer' },
  { method: 'POST', path: '/api/loyalty/redeem', access: 'Customer' },
  { method: 'POST', path: '/api/addresses', access: 'Customer' },
  { method: 'POST', path: '/api/partners/apply', access: 'Public' },
  { method: 'POST', path: '/api/support', access: 'Public' },
  { method: 'POST', path: '/api/owner/menu-items', access: 'Role: owner' },
  { method: 'PATCH', path: '/api/owner/orders/:id/status', access: 'Role: owner' },
  { method: 'PATCH', path: '/api/rider/orders/:id/status', access: 'Role: rider' },
  { method: 'GET', path: '/api/admin/analytics', access: 'Role: admin' },
  { method: 'PATCH', path: '/api/admin/users/:id/toggle', access: 'Role: admin' },
] as const;

export interface BootstrapPayload {
  users: UserProfile[];
  categories: FoodCategory[];
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  orders: Order[];
  reviews: Review[];
  promos: PromoCode[];
  riders: RiderProfile[];
  savedAddresses: SavedAddress[];
  notifications: AppNotification[];
  loyalty: { balance: number; lifetimeEarned: number; transactions: LoyaltyTransaction[] };
  partnerApplications: PartnerApplication[];
  supportInquiries: SupportInquiry[];
  favoriteRestaurantIds: string[];
  favoriteMenuItemIds: string[];
}

export const systemApi = {
  async bootstrap(): Promise<ApiResult<BootstrapPayload>> {
    return requestJson<BootstrapPayload>('/api/bootstrap');
  },
};

export const authApi = {
  async login(payload: { email: string; password: string }): Promise<ApiResult<AuthSession>> {
    return requestJson<AuthSession>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async previewRole(role: UserRole): Promise<ApiResult<AuthSession>> {
    return requestJson<AuthSession>('/api/auth/preview', {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
  },

  async register(payload: {
    name: string;
    email: string;
    phone: string;
    address: string;
    password: string;
  }): Promise<ApiResult<AuthSession>> {
    return requestJson<AuthSession>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async forgotPassword(email: string): Promise<ApiResult<{ message: string }>> {
    return requestJson<{ message: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async updateProfile(profile: Partial<UserProfile>): Promise<ApiResult<{ user: UserProfile }>> {
    return requestJson<{ user: UserProfile }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  },
};

export const restaurantApi = {
  async listRestaurants(): Promise<ApiResult<{ restaurants: Restaurant[] }>> {
    return requestJson<{ restaurants: Restaurant[] }>('/api/restaurants');
  },

  async createMenuItem(item: Omit<MenuItem, 'id'>): Promise<ApiResult<{ item: MenuItem }>> {
    return requestJson<{ item: MenuItem }>('/api/owner/menu-items', {
      method: 'POST',
      body: JSON.stringify(item),
    });
  },

  async updateMenuItem(
    id: string,
    patch: Partial<MenuItem>,
  ): Promise<ApiResult<{ item: MenuItem }>> {
    return requestJson<{ item: MenuItem }>(`/api/owner/menu-items/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async deleteMenuItem(id: string): Promise<ApiResult<{ ok: boolean }>> {
    return requestJson<{ ok: boolean }>(`/api/owner/menu-items/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async toggleRestaurantOpen(id: string): Promise<ApiResult<{ restaurant: Restaurant }>> {
    return requestJson<{ restaurant: Restaurant }>(
      `/api/owner/restaurants/${encodeURIComponent(id)}/toggle`,
      { method: 'PATCH' },
    );
  },

  async addCategory(name: string): Promise<ApiResult<{ category: FoodCategory }>> {
    return requestJson<{ category: FoodCategory }>('/api/owner/categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  },

  async deleteCategory(id: string): Promise<ApiResult<{ ok: boolean }>> {
    return requestJson<{ ok: boolean }>(`/api/owner/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};

export const orderApi = {
  async placeOrder(payload: {
    customerName?: string;
    customerPhone?: string;
    restaurantId: string;
    deliveryAddress: string;
    deliveryInstructions?: string;
    paymentMethodLabel?: string;
    promoCode?: string;
    redeemedPoints?: number;
    items: { menuItemId: string; quantity: number; note?: string }[];
  }): Promise<
    ApiResult<{
      order: Order;
      loyalty?: { balance: number; lifetimeEarned: number; transactions: LoyaltyTransaction[] };
    }>
  > {
    return requestJson<{
      order: Order;
      loyalty?: { balance: number; lifetimeEarned: number; transactions: LoyaltyTransaction[] };
    }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    roleScope: UserRole,
  ): Promise<ApiResult<{ order: Order }>> {
    return requestJson<{ order: Order }>(
      `/api/${roleScope}/orders/${encodeURIComponent(orderId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
    );
  },
};

export const reviewApi = {
  async createReview(
    payload: Omit<Review, 'id' | 'createdAt'>,
  ): Promise<ApiResult<{ review: Review; restaurant?: Restaurant }>> {
    return requestJson<{ review: Review; restaurant?: Restaurant }>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export const promoApi = {
  async validatePromo(code: string, subtotal: number): Promise<ApiResult<{ valid: boolean }>> {
    return requestJson<{ valid: boolean }>('/api/promos/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    });
  },
};

export const loyaltyApi = {
  async getSummary(): Promise<
    ApiResult<{ balance: number; lifetimeEarned: number; transactions: LoyaltyTransaction[] }>
  > {
    return requestJson<{
      balance: number;
      lifetimeEarned: number;
      transactions: LoyaltyTransaction[];
    }>('/api/loyalty');
  },

  async validateRedemption(
    points: number,
    subtotal: number,
  ): Promise<ApiResult<{ valid: boolean; discountEtb: number }>> {
    return requestJson<{ valid: boolean; discountEtb: number }>('/api/loyalty/redeem', {
      method: 'POST',
      body: JSON.stringify({ points, subtotal }),
    });
  },
};

export const favoriteApi = {
  async toggle(kind: 'restaurant' | 'menuItem', id: string) {
    return requestJson<{ favoriteRestaurantIds: string[]; favoriteMenuItemIds: string[] }>(
      '/api/favorites/toggle',
      {
        method: 'POST',
        body: JSON.stringify({ kind, id }),
      },
    );
  },
};

export const addressApi = {
  async saveAddress(
    address: Omit<SavedAddress, 'id'>,
  ): Promise<ApiResult<{ address: SavedAddress }>> {
    return requestJson<{ address: SavedAddress }>('/api/addresses', {
      method: 'POST',
      body: JSON.stringify(address),
    });
  },

  async deleteAddress(id: string): Promise<ApiResult<{ ok: boolean }>> {
    return requestJson<{ ok: boolean }>(`/api/addresses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async setDefault(id: string): Promise<ApiResult<{ savedAddresses: SavedAddress[] }>> {
    return requestJson<{ savedAddresses: SavedAddress[] }>(
      `/api/addresses/${encodeURIComponent(id)}/default`,
      { method: 'PATCH' },
    );
  },
};

export const notificationApi = {
  async markRead(id: string) {
    return requestJson<{ ok: boolean }>(`/api/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
    });
  },

  async markAllRead() {
    return requestJson<{ ok: boolean }>('/api/notifications/read-all', { method: 'POST' });
  },
};

export const partnerApi = {
  async apply(
    payload: Omit<PartnerApplication, 'id' | 'submittedAt'>,
  ): Promise<ApiResult<{ application: PartnerApplication }>> {
    return requestJson<{ application: PartnerApplication }>('/api/partners/apply', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export const supportApi = {
  async submitInquiry(
    payload: Omit<SupportInquiry, 'id' | 'submittedAt'>,
  ): Promise<ApiResult<{ inquiry: SupportInquiry }>> {
    return requestJson<{ inquiry: SupportInquiry }>('/api/support', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export const riderApi = {
  async updateStatus(riderId: string, status: RiderProfile['status']) {
    return requestJson<{ rider: RiderProfile }>('/api/rider/status', {
      method: 'PATCH',
      body: JSON.stringify({ riderId, status }),
    });
  },
};

export const adminApi = {
  async getAnalytics(): Promise<ApiResult<PlatformAnalytics>> {
    return requestJson<PlatformAnalytics>('/api/admin/analytics');
  },

  async toggleUserStatus(userId: string): Promise<ApiResult<{ user: UserProfile }>> {
    return requestJson<{ user: UserProfile }>(
      `/api/admin/users/${encodeURIComponent(userId)}/toggle`,
      { method: 'PATCH' },
    );
  },

  async createRestaurant(
    rest: Omit<Restaurant, 'id' | 'rating' | 'reviewCount'>,
  ): Promise<ApiResult<{ restaurant: Restaurant }>> {
    return requestJson<{ restaurant: Restaurant }>('/api/admin/restaurants', {
      method: 'POST',
      body: JSON.stringify(rest),
    });
  },

  async assignRider(orderId: string, riderId: string): Promise<ApiResult<{ order: Order }>> {
    return requestJson<{ order: Order }>(
      `/api/admin/orders/${encodeURIComponent(orderId)}/assign-rider`,
      {
        method: 'PATCH',
        body: JSON.stringify({ riderId }),
      },
    );
  },
};
