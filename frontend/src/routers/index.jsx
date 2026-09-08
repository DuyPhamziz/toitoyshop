import React, { Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from '../app/router/ProtectedRoute';
import UserLayout from '../app/layouts/UserLayout';
import PrivateRoutes from './PrivateRoutes';
import LoadingSkeleton from '../shared/components/Loaders/LoadingSkeleton';

const CartPage            = React.lazy(() => import('../features/cart/pages/CartPage'));
const CheckoutPage        = React.lazy(() => import('../features/cart/pages/CheckoutPage'));
const OrdersPage          = React.lazy(() => import('../features/orders/pages/OrdersPage'));
const PurchaseHistoryPage = React.lazy(() => import('../features/orders/pages/PurchaseHistoryPage'));
const OrderSuccessPage    = React.lazy(() => import('../features/orders/pages/OrderSuccessPage'));
const Favorites           = React.lazy(() => import('../pages/user/favorites/Favorites'));
const AccountProfile      = React.lazy(() => import('../pages/user/account/AccountProfile'));

// Helper function to lazy load with hydration fallback
const lazyRoute = (importFn) => ({
  lazy: () => importFn().then(m => ({
    Component: m.default
  })),
  HydrateFallback: LoadingSkeleton,
});

/**
 * createAppRouter - Router configuration refactored
 */
export function createAppRouter() {
  return createBrowserRouter([
    {
      element: <UserLayout />,
      children: [
        {
          path: '/',
          ...lazyRoute(() => import('../pages/user/home/Home')),
        },
        {
          path: '/products',
          ...lazyRoute(() => import('../features/products/pages/ProductListPage')),
        },
        {
          path: '/products/:id',
          ...lazyRoute(() => import('../features/products/pages/ProductDetailPage')),
        },
        {
          path: '/category/:categoryId',
          ...lazyRoute(() => import('../features/products/pages/CategoryProductsPage')),
        },
        {
          path: '/cart',
          element: <ProtectedRoute><CartPage /></ProtectedRoute>,
        },
        {
          path: '/checkout',
          element: <ProtectedRoute><CheckoutPage /></ProtectedRoute>,
        },
        {
          path: '/orders',
          element: <ProtectedRoute><OrdersPage /></ProtectedRoute>,
        },
        {
          path: '/purchase-history',
          element: <ProtectedRoute><PurchaseHistoryPage /></ProtectedRoute>,
        },
        {
          path: '/order-success',
          element: <ProtectedRoute><OrderSuccessPage /></ProtectedRoute>,
        },
        {
          path: '/favorites',
          element: <ProtectedRoute><Favorites /></ProtectedRoute>,
        },
        {
          path: '/account',
          element: <ProtectedRoute><AccountProfile /></ProtectedRoute>,
        },
        {
          path: '/collections',
          ...lazyRoute(() => import('../pages/user/collections/Collections')),
        },
        {
          path: '/promotions',
          ...lazyRoute(() => import('../pages/user/promotions/Promotions')),
        },
        {
          path: '/faq',
          ...lazyRoute(() => import('../pages/user/faq/FAQ')),
        },
        {
          path: '/about',
          ...lazyRoute(() => import('../pages/user/about/About')),
        },
        {
          path: '/store',
          ...lazyRoute(() => import('../pages/user/store/Store')),
        },
          {
            path: '/payment-result',
            ...lazyRoute(() => import('../pages/user/payment/PaymentResultPage')),
          },
        {
          path: '/login',
          ...lazyRoute(() => import('../features/auth/pages/LoginPage')),
        },
        {
          path: '/register',
          ...lazyRoute(() => import('../features/auth/pages/RegisterPage')),
        },
        {
          path: '/forgot-password',
          ...lazyRoute(() => import('../features/auth/pages/ForgotPasswordPage')),
        },
        {
          path: '/reset-password',
          ...lazyRoute(() => import('../features/auth/pages/ResetPasswordPage')),
        },
        {
          path: '*',
          ...lazyRoute(() => import('../pages/common/NotFound')),
        },
      ],
    },
    ...PrivateRoutes,
  ]);
}

const routes = createAppRouter();
export default routes;