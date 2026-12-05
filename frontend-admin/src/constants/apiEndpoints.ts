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
    CATEGORIES: {
      BASE: '/admin/categories',
      BY_ID: (id: string) => `/admin/categories/${id}`,
      UPLOAD_IMAGE: (id: string) => `/admin/categories/${id}/image`,
      REMOVE_IMAGE: (id: string) => `/admin/categories/${id}/image`,
    },
    PRODUCTS: {
      BASE: '/admin/products',
      BY_ID: (id: string) => `/admin/products/${id}`,
    },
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

