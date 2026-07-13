import api from '../../../api/api';

// api interceptor unwraps: axios response → ApiResponse from backend
// So all these return ApiResponse objects { success, message, data }
// We unwrap .data for convenience

export const getAllBanners = () => {
    return api.get('/banners/admin/all')
        .then((res) => res?.data ?? []);
};

export const getActiveBanners = () => {
    return api.get('/banners/active')
        .then((res) => res?.data ?? []);
};

export const getBannerById = (id) => {
    return api.get(`/banners/${id}`)
        .then((res) => res?.data ?? null);
};

export const createBanner = (data) => {
    return api.post('/banners', data)
        .then((res) => res?.data ?? null);
};

export const updateBanner = (id, data) => {
    return api.put(`/banners/${id}`, data)
        .then((res) => res?.data ?? null);
};

export const deleteBanner = (id) => {
    return api.delete(`/banners/${id}`);
};

export const uploadBannerImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    // api interceptor unwraps axios response → ApiResponse from backend
    const apiResponse = await api.post('/banners/upload-image', formData);
    // apiResponse = { success: true, message: '...', data: { imageUrl: '/api/banners/images/xxx.png' } }
    if (apiResponse && apiResponse.success && apiResponse.data && apiResponse.data.imageUrl) {
        return apiResponse.data.imageUrl; // returns: "/api/banners/images/xxx.png"
    }
    throw new Error(apiResponse?.message || 'Upload ảnh thất bại');
};
