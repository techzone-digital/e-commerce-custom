import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from '../App';
import { AdminLogin } from '../features/admin/auth/pages/AdminLogin';
import { AdminPlaceholderDashboard } from '../pages/Admin/AdminPlaceholderDashboard';
import { ProtectedRoute } from './ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: (
          <ProtectedRoute allowedRoles={['admin', 'superadmin']} authType="admin" redirectPath="/login">
            <AdminPlaceholderDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: 'login',
        element: <AdminLogin />,
      },
      // Fallback for /admin or nested routes to stay backward-compatible
      {
        path: 'admin',
        element: <Navigate to="/" replace />,
      },
      {
        path: 'admin/login',
        element: <Navigate to="/login" replace />,
      },
      {
        path: 'admin/products',
        element: (
          <ProtectedRoute allowedRoles={['admin', 'superadmin']} authType="admin" redirectPath="/login">
            <AdminPlaceholderDashboard initialView="products" />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/products/:id',
        element: (
          <ProtectedRoute allowedRoles={['admin', 'superadmin']} authType="admin" redirectPath="/login">
            <AdminPlaceholderDashboard initialView="product-details" />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/categories',
        element: (
          <ProtectedRoute allowedRoles={['admin', 'superadmin']} authType="admin" redirectPath="/login">
            <AdminPlaceholderDashboard initialView="categories" />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/categories/:id',
        element: (
          <ProtectedRoute allowedRoles={['admin', 'superadmin']} authType="admin" redirectPath="/login">
            <AdminPlaceholderDashboard initialView="category-details" />
          </ProtectedRoute>
        ),
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
