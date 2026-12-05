import { Router } from 'express';
import { authRoutes, adminAuthRoutes } from '../modules/auth/auth.routes.js';
import { adminUserRoutes } from '../modules/users/users.routes.js';
import { adminCategoryRoutes } from '../modules/categories/categories.routes.js';
import adminProductRoutes from '../modules/products/products.routes.js';

export const apiRouter = Router();

// Customer authentication routes -> /api/v1/auth/*
apiRouter.use('/auth', authRoutes);

// Admin routes -> /api/v1/admin/*
apiRouter.use('/admin', adminAuthRoutes);
apiRouter.use('/admin/users', adminUserRoutes);
apiRouter.use('/admin/categories', adminCategoryRoutes);
apiRouter.use('/admin/products', adminProductRoutes);



