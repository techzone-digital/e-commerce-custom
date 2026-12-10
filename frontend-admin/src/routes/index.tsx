import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from '../App';
import { AdminLogin } from '../features/admin/auth/pages/AdminLogin';
import { AdminPlaceholderDashboard } from '../pages/Admin/AdminPlaceholderDashboard';
import { CategoryManagementPage } from '../features/categories/components';
import { CategoryDetailsPage } from '../features/categories/components/CategoryDetailsPage';
import { ProductManagementPage } from '../features/products/components/ProductManagementPage';
import { ProductDetailsPage } from '../features/products/components/ProductDetailsPage';
import { ProtectedRoute } from './ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        path: 'login',
        element: <AdminLogin />,
      },
      {
        path: 'admin/login',
        element: <Navigate to="/login" replace />,
      },
      {
        element: (
          <ProtectedRoute allowedRoles={['admin', 'superadmin']} authType="admin" redirectPath="/login">
            <AdminPlaceholderDashboard />
          </ProtectedRoute>
        ),
        children: [
          {
            index: true,
            element: null,
          },
          {
            path: 'admin/products',
            element: <ProductManagementPage />,
          },
          {
            path: 'admin/products/:id',
            element: <ProductDetailsPage />,
          },
          {
            path: 'admin/categories',
            element: <CategoryManagementPage />,
          },
          {
            path: 'admin/categories/:id',
            element: <CategoryDetailsPage />,
          },
        ],
      },
      // Fallback for /admin or nested routes to stay backward-compatible
      {
        path: 'admin',
        element: <Navigate to="/" replace />,
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
