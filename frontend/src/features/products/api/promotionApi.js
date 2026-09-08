import api from '../../../api/api';

const unwrap = (response) => response?.data ?? response;

/**
 * Lấy danh sách khuyến mãi áp dụng cho một sản phẩm
 * @param {string} productId - ID sản phẩm
 * @param {AbortSignal} signal - Signal để hủy request
 * @returns {Promise<ProductPromotionResponse[]>}
 */
export const getProductPromotions = async (productId, signal) => {
    const response = await api.get(`/promotions/product/${productId}`, { signal });
    return unwrap(response);
};

/**
 * Lấy chi tiết một khuyến mãi
 * @param {string} promotionId - ID khuyến mãi
 * @param {AbortSignal} signal - Signal để hủy request
 * @returns {Promise<PromotionResponse>}
 */
export const getPromotionById = async (promotionId, signal) => {
    const response = await api.get(`/promotions/${promotionId}`, { signal });
    return unwrap(response);
};

/**
 * Lấy danh sách tất cả khuyến mãi công khai (cho quản lý và tìm kiếm)
 * @param {object} params - Query parameters (page, size, keyword, status, etc.)
 * @param {AbortSignal} signal - Signal để hủy request
 * @returns {Promise}
 */
export const getPromotions = async (params = {}, signal) => {
    const response = await api.get('/promotions', { params, signal });
    return unwrap(response);
};

/**
 * Xác thực mã khuyến mãi (kiểm tra xem có áp dụng được cho đơn hàng không)
 * @param {object} data - { code, cartSubtotal }
 * @returns {Promise<VoucherValidateResponse>}
 */
export const validateVoucher = async (data) => {
    const response = await api.post('/promotions/validate-voucher', data);
    return unwrap(response);
};
