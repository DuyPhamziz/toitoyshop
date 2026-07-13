import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getProducts,
  getProductById,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../api/productApi';
import {
  getMyOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
} from '../api/orderApi';

/**
 * ===== PRODUCT QUERIES =====
 */

/**
 * useProducts - Fetch paginated products with caching
 * @param {number} page - Page number (0-indexed)
 * @param {number} size - Items per page
 * @param {Object} options - React Query options
 */
export function useProducts(page = 0, size = 12, options = {}) {
  return useQuery({
    queryKey: ['products', page, size],
    queryFn: () => getProducts({ page, size }),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    retry: 2,
    ...options,
  });
}

/**
 * useProduct - Fetch single product by ID
 * @param {string|number} id - Product ID
 * @param {Object} options - React Query options
 */
export function useProduct(id, options = {}) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => getProductById(id),
    enabled: !!id, // Don't fetch if id is falsy
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000,
    retry: 2,
    ...options,
  });
}

/**
 * useSearchProducts - Search products with debounce built-in
 * @param {string} query - Search query
 * @param {Object} options - React Query options
 */
export function useSearchProducts(query = '', options = {}) {
  return useQuery({
    queryKey: ['searchProducts', query],
    queryFn: () => {
      if (!query.trim()) {
        return { content: [], totalElements: 0 };
      }
      return searchProducts(query);
    },
    enabled: query.trim().length > 0,
    staleTime: 3 * 60 * 1000, // 3 minutes
    gcTime: 5 * 60 * 1000,
    retry: 1,
    ...options,
  });
}

/**
 * useCreateProduct - Mutation for creating product
 */
export function useCreateProduct(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (productData) => createProduct(productData),
    onSuccess: () => {
      // Invalidate product list cache
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    ...options,
  });
}

/**
 * useUpdateProduct - Mutation for updating product
 */
export function useUpdateProduct(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateProduct(id, data),
    onSuccess: (data) => {
      // Update specific product cache
      queryClient.setQueryData(['product', data.id], data);
      // Invalidate product list
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    ...options,
  });
}

/**
 * useDeleteProduct - Mutation for deleting product
 */
export function useDeleteProduct(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    ...options,
  });
}

/**
 * ===== ORDER QUERIES =====
 */

/**
 * useOrders - Fetch orders for the currently authenticated user (paginated).
 * Identity comes from the JWT — no userId parameter needed.
 */
export function useOrders(params = {}, options = {}) {
  return useQuery({
    queryKey: ['orders', params],
    queryFn: () => getMyOrders(params),
    staleTime: 3 * 60 * 1000, // 3 minutes
    gcTime: 5 * 60 * 1000,
    retry: 2,
    ...options,
  });
}

/**
 * useOrder - Fetch single order by ID
 * @param {string|number} id - Order ID
 * @param {Object} options - React Query options
 */
export function useOrder(id, options = {}) {
  return useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrderById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
    ...options,
  });
}

/**
 * useCreateOrder - Mutation for creating an order.
 * User identity is resolved from the JWT on the backend.
 */
export function useCreateOrder(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderData) => createOrder(orderData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    ...options,
  });
}

/**
 * useUpdateOrderStatus - Mutation for updating order status
 */
export function useUpdateOrderStatus(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }) => updateOrderStatus(id, status),
    onSuccess: (data) => {
      queryClient.setQueryData(['order', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    ...options,
  });
}
