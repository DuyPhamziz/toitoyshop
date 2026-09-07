import api from '../../../api/api';

export const getMyProfile = async () => {
  return api.get('/users/me/profile');
};

export const updateMyProfile = async (payload) => {
  return api.put('/users/me/profile', payload);
};

export const uploadAvatar = async (userId, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post(`/users/${userId}/upload-avatar`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// ─── Address management ────────────────────────────────────────────────────────

export const getMyAddresses = async () => {
  return api.get('/users/me/addresses');
};

export const createAddress = async (payload) => {
  return api.post('/users/me/addresses', payload);
};

export const updateAddress = async (addressId, payload) => {
  return api.put(`/users/me/addresses/${addressId}`, payload);
};

export const deleteAddress = async (addressId) => {
  return api.delete(`/users/me/addresses/${addressId}`);
};

export const setDefaultAddress = async (addressId) => {
  return api.put(`/users/me/addresses/${addressId}/default`);
};
