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

        // Redirect to login on 401 (only for authenticated endpoints)
        if (isAuthError(error)) {
            localStorage.removeItem("token");
            if (!window.location.pathname.includes('/login')) {
                window.location.href = '/login';
            }
        }

        return Promise.reject(normalized);
    }
);

export default api;