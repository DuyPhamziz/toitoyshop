import api from '../../../api/api';

const unwrap = (response) => response?.data ?? response;

const normalizeImageUrl = (value) => {
    if (!value || typeof value !== 'string') {
        return value;
    }
    if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/') || value.startsWith('data:') || value.startsWith('blob:')) {
        return value;
    }
    return `/api/products/images/${value}`;
};

const normalizeVariant = (variant = {}) => ({
    ...variant,
    imageUrl: normalizeImageUrl(variant.imageUrl),
    imageUrls: Array.isArray(variant.imageUrls) ? variant.imageUrls.map(normalizeImageUrl).filter(Boolean) : [],
});

const normalizeProduct = (product = {}) => ({
    ...product,
    imageUrl: normalizeImageUrl(product.imageUrl),
    image: normalizeImageUrl(product.image),
    imageUrls: Array.isArray(product.imageUrls) ? product.imageUrls.map(normalizeImageUrl).filter(Boolean) : [],
});

const normalizeProductCollection = (payload) => {
    if (Array.isArray(payload)) {
        return payload.map(normalizeProduct);
    }
    if (payload && Array.isArray(payload.content)) {
        return {
            ...payload,
            content: payload.content.map(normalizeProduct),
        };
    }
    return normalizeProduct(payload);
};

export const getProducts = async (params = {}, signal) => {
    const response = await api.get('/products', { params, signal });
    return normalizeProductCollection(unwrap(response));
};

export const getAdminProducts = async (params = {}, signal) => {
    const response = await api.get('/products/admin/all', { params, signal });
    return normalizeProductCollection(unwrap(response));
};

export const searchProducts = async ({ keyword, page = 0, size = 20 }, signal) => {
    const response = await api.get('/products/search', {
        params: { keyword, page, size },
        signal,
    });
    return normalizeProductCollection(unwrap(response));
};

export const getProductById = async (id, signal) => {
    const response = await api.get(`/products/${id}`, { signal });
    return normalizeProduct(unwrap(response));
};

export const trackProductView = async (productId) => {
    const response = await api.post(`/products/${productId}/view`);
    return unwrap(response);
};

export const getProductsByCategoryId = async (categoryId, params = {}, signal) => {
    const response = await api.get(`/products/category/${categoryId}`, {
        params,
        signal,
    });
    return normalizeProductCollection(unwrap(response));
};

export const getProductVariants = async (productId, signal) => {
    const response = await api.get(`/products/${productId}/variants`, { signal });
    const payload = unwrap(response);
    return Array.isArray(payload) ? payload.map(normalizeVariant) : payload;
};

export const getPublicProductVariants = async (productId, signal) => {
    const response = await api.get(`/products/${productId}/variants/public`, { signal });
    const payload = unwrap(response);
    return Array.isArray(payload) ? payload.map(normalizeVariant) : payload;
};

export const createProductVariant = async (productId, data) => {
    const payload = {
        ...data,
        imageUrls: Array.isArray(data?.imageUrls) ? data.imageUrls : [],
    };
    const response = await api.post(`/products/${productId}/variants`, payload);
    return unwrap(response);
};

export const updateProductVariant = async (variantId, data) => {
    const response = await api.put(`/variants/${variantId}`, data);
    return unwrap(response);
};

export const deleteProductVariant = async (variantId) => {
    const response = await api.delete(`/variants/${variantId}`);
    return unwrap(response);
};

export const createProduct = async (data) => {
    const response = await api.post('/products', data);
    return unwrap(response);
};

export const uploadProductImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/products/upload-image', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return unwrap(response);
};

export const uploadProductImages = async (files = []) => {
    const safeFiles = Array.isArray(files) ? files.filter(Boolean) : [];
    if (safeFiles.length === 0) {
        return [];
    }

    const uploaded = [];
    for (const file of safeFiles) {
        const result = await uploadProductImage(file);
        if (result?.imageUrl) {
            uploaded.push(result.imageUrl);
        }
    }

    return uploaded;
};

export const updateProduct = async (id, data) => {
    const response = await api.put(`/products/${id}`, data);
    return unwrap(response);
};

export const deleteProduct = async (id) => {
    const response = await api.delete(`/products/${id}`);
    return unwrap(response);
};

export const updateVariantStock = async (variantId, stockQuantity) => {
    const response = await api.patch(`/variants/${variantId}/stock`, { stockQuantity });
    return unwrap(response);
};

export const updateProductPrice = async (productId, price) => {
    const response = await api.patch(`/products/${productId}/price`, { price });
    return unwrap(response);
};

export const deactivateProduct = async (productId) => {
    const response = await api.patch(`/products/${productId}/deactivate`);
    return unwrap(response);
};

export const getBestSellers = async (limit = 8) => {
    const response = await api.get('/products/best-sellers', { params: { limit } });
    return normalizeProductCollection(unwrap(response));
};

export const getNewArrivals = async (limit = 8) => {
    const response = await api.get('/products/new-arrivals', { params: { limit } });
    return normalizeProductCollection(unwrap(response));
};

