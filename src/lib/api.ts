import axios from 'axios';

// Base URL - use environment variable in production, proxy in development
// Backend routes are mounted at /api, so we append it
const BASE_URL = import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : '/api';

export const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add JWT token to all requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            console.error('API Error Response:', error.response.data);
            console.error('API Status:', error.response.status);
        } else if (error.request) {
            console.error('API No Response (Network Error):', error.message);
        } else {
            console.error('API Setup Error:', error.message);
        }
        return Promise.reject(error);
    }
);

// Helper to handle API errors gracefully
export const handleApiError = (error: any) => {
    if (error.response) {
        console.error('API Error:', error.response.data);
        throw new Error(error.response.data.error || 'An error occurred');
    } else {
        console.error('Network Error:', error.message);
        throw new Error('Network error. Please check your connection.');
    }
};
