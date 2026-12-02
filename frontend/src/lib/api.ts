import axios from 'axios';
import Cookies from 'js-cookie';

// Use relative URL to leverage Next.js rewrites (avoids CORS issues)
const API_URL = '/api/v1';

export const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' }, withCredentials: true });

api.interceptors.request.use((config) => {
  const token = Cookies.get('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only attempt token refresh for 401 errors on auth-required routes
    // Skip for public routes like /ai/chat that use optionalAuth
    const isAuthRoute = originalRequest.url && (
      originalRequest.url.includes('/auth/me') ||
      originalRequest.url.includes('/orders') ||
      originalRequest.url.includes('/users/') ||
      originalRequest.url.includes('/cart')
    );

    if (error.response?.status === 401 && !originalRequest._retry && isAuthRoute) {
      originalRequest._retry = true;

      const refreshToken = Cookies.get('refreshToken');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
          Cookies.set('accessToken', res.data.tokens.accessToken);
          originalRequest.headers.Authorization = `Bearer ${res.data.tokens.accessToken}`;
          return api(originalRequest);
        } catch (refreshError: any) {
          // Only force-logout if the refresh token is confirmed invalid (401)
          if (refreshError.response?.status === 401) {
            Cookies.remove('accessToken');
            Cookies.remove('refreshToken');
            // Soft redirect — don't hard-reload, let Next.js router handle it
            if (typeof window !== 'undefined') {
              const returnTo = encodeURIComponent(window.location.pathname + window.location.search);
              window.location.replace(`/auth/login?redirect=${returnTo}`);
            }
          }
          // For network errors, do NOT redirect — backend may just be temporarily down
        }
      }
    }

    return Promise.reject(error);
  }
);

export const authApi = {
  // Legacy OTP auth (keeping for backward compatibility)
  sendOTP: (phone: string) => api.post('/auth/phone/send-otp', { phone }),
  verifyOTP: (phone: string, otp: string) => api.post('/auth/phone/verify-otp', { phone, otp }),
  sendMagicLink: (email: string) => api.post('/auth/email/send-link', { email }),

  // Local email/password login (bypasses Firebase — works even when Firebase is suspended)
  emailLogin: (email: string, password: string) =>
    api.post('/auth/email/login', { email, password }),

  // Firebase authentication
  firebaseAuth: (idToken: string, provider: 'phone' | 'google' | 'apple' | 'email') =>
    api.post('/auth/firebase', { idToken, provider }),

  // Common
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const productsApi = {
  getAll: (params?: any) => api.get('/products', { params }),
  getBySlug: (slug: string) => api.get(`/products/slug/${slug}`),
  getFeatured: () => api.get('/products/featured'),
  search: (q: string) => api.get('/products/search', { params: { q } }),
};

export const categoriesApi = {
  getAll: () => api.get('/categories'),
  getBySlug: (slug: string) => api.get(`/categories/${slug}`),
};

export const cartApi = {
  get: () => api.get('/cart'),
  add: (productId: string, quantity?: number) => api.post('/cart/add', { productId, quantity }),
  remove: (productId: string) => api.delete(`/cart/${productId}`),
  clear: () => api.delete('/cart'),
};

export const ordersApi = {
  create: (data: any) => api.post('/orders', data),
  getAll: () => api.get('/orders'),
  getById: (id: string) => api.get(`/orders/${id}`),
  cancel: (id: string, reason?: string) => api.post(`/orders/${id}/cancel`, { reason }),
};

export const aiApi = {
  chat: (message: string, conversationId?: string) => api.post('/ai/chat', { message, conversationId }),
  getConversations: () => api.get('/ai/conversations'),
};

export const wishlistApi = {
  getAll: () => api.get('/users/wishlist'),
  add: (productId: string) => api.post('/users/wishlist', { productId }),
  remove: (productId: string) => api.delete(`/users/wishlist/${productId}`),
};

export default api;

/* ---------------------------- Media / Graphics CMS ---------------------------- */
export interface MediaAssetRow {
  id: string;
  assetId: string;
  section: string;
  url: string;
  cloudinaryPublicId: string | null;
  width?: number | null;
  height?: number | null;
}

export const mediaApi = {
  status: () => api.get('/media/status'),
  list: () => api.get('/media'),
  uploadGraphic: (assetId: string, file: File, force = false) => {
    const form = new FormData();
    form.append('image', file);
    return api.put(`/media/admin/${assetId}${force ? '?force=1' : ''}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  resetGraphic: (assetId: string) => api.delete(`/media/admin/${assetId}`),
  syncGraphics: () => api.post('/media/admin/sync-graphics', {}),
  uploadProductImage: (productId: string, file: File) => {
    const form = new FormData();
    form.append('image', file);
    return api.put(`/media/admin/products/${productId}/image`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
