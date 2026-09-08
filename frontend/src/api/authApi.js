import api from './api';

export const authApi = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
    sendEmailOtp: (email) => api.post('/auth/email/send-otp', { email }),
    verifyEmailOtp: (email, otp) => api.post('/auth/email/verify-otp', { email, otp }),
    forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
    resetPassword: (payload) => api.post('/auth/reset-password', payload),
    logout: (refreshToken) => api.post('/auth/logout', { refreshToken }),
};

export default authApi;
