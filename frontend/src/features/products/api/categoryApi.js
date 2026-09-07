import api from '../../../api/api';

const unwrap = (response) => response?.data ?? response;

export const getCategories = async () => {
    const response = await api.get('/categories');
    return unwrap(response);
};

export const getAllCategories = async () => {
    const response = await api.get('/categories/admin/all');
    return unwrap(response);
};

export const getCategoryById = async (id) => {
    const response = await api.get(`/categories/${id}`);
    return unwrap(response);
};

export const createCategory = async (data) => {
    const response = await api.post('/categories', data);
    return unwrap(response);
};

export const updateCategory = async (id, data) => {
    const response = await api.put(`/categories/${id}`, data);
    return unwrap(response);
};

export const deleteCategory = async (id) => {
    const response = await api.delete(`/categories/${id}`);
    return unwrap(response);
};

export const uploadCategoryImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/categories/upload-image', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return unwrap(response);
};
