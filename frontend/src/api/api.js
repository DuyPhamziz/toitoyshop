import axios from 'axios';
import { parseError, isAuthError } from '../shared/utils/errorHandler.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: false,
});

const AUTH_REQUIRED_PATH_PREFIXES = [
    '/cart',
    '/checkout',
    '/orders',
    '/purchase-history',
    '/favorites',
    '/account',
    '/admin',
    '/staff',
];

const shouldRedirectToLogin = () => {
    const path = window.location.pathname || '/';
    return AUTH_REQUIRED_PATH_PREFIXES.some((prefix) => path.startsWith(prefix));
};

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // Let browser set multipart boundary automatically for FormData payloads.
    if (config.data instanceof FormData && config.headers) {
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
    }

    return config;
});

api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        // Normalize all errors through parseError before rejecting
        const normalized = parseError(error);

        // Redirect to login only when user is on protected routes.
        // Public pages (e.g. product detail) should remain accessible for guests.
        if (isAuthError(error)) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            if (shouldRedirectToLogin() && !window.location.pathname.includes('/login')) {
                window.location.href = '/login';
            }
        }

        return Promise.reject(normalized);
    }
);

export default api;