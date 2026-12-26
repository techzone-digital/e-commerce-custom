import { Router } from 'express';
import { authRoutes, adminAuthRoutes } from '../modules/auth/auth.routes.js';
import { adminUserRoutes } from '../modules/users/users.routes.js';
import { adminCategoryRoutes, publicCategoryRoutes } from '../modules/categories/categories.routes.js';
import adminProductRoutes, { publicProductRoutes } from '../modules/products/products.routes.js';
import { cartRoutes } from '../modules/cart/cart.routes.js';
import { addressRoutes } from '../modules/addresses/addresses.routes.js';

export const apiRouter = Router();

// Customer authentication routes -> /api/v1/auth/*
apiRouter.use('/auth', authRoutes);

// Public catalog routes -> /api/v1/categories/* & /api/v1/products/*
apiRouter.use('/categories', publicCategoryRoutes);
apiRouter.use('/products', publicProductRoutes);

// Customer cart routes -> /api/v1/cart/*
apiRouter.use('/cart', cartRoutes);

// Customer address routes -> /api/v1/addresses/*
apiRouter.use('/addresses', addressRoutes);

// Admin routes -> /api/v1/admin/*
apiRouter.use('/admin', adminAuthRoutes);
apiRouter.use('/admin/users', adminUserRoutes);
apiRouter.use('/admin/categories', adminCategoryRoutes);
apiRouter.use('/admin/products', adminProductRoutes);



