export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    GOOGLE: '/auth/google',
    REGISTER: '/auth/register',
    SIGNUP: '/auth/signup',
    VERIFY_OTP: '/auth/verify-otp',
    RESEND_OTP: '/auth/resend-otp',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  ADMIN: {
    LOGIN: '/admin/login',
  },
  PRODUCTS: {
    BASE: '/products',
    DETAILS: (id: string) => `/products/${id}`,
  },
  CATEGORIES: {
    BASE: '/categories',
  },
  CART: {
    BASE: '/cart',
    MERGE: '/cart/merge',
  },
  ADDRESSES: {
    BASE: '/addresses',
    DETAILS: (id: string) => `/addresses/${id}`,
    SET_DEFAULT: (id: string) => `/addresses/${id}/default`,
  },
  WISHLIST: {
    BASE: '/wishlist',
  },
  ORDERS: {
    BASE: '/orders',
  },
  PAYMENTS: {
    CREATE_INTENT: '/payments/create-intent',
    VERIFY: '/payments/verify',
  },
} as const;

