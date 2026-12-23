import axios from 'axios';

const getDefaultBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  if (typeof window !== 'undefined' && window.location.hostname) {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }
  return 'http://localhost:4000';
};

const api = axios.create({
  // If VITE_API_URL is set in production, use it. Otherwise, match the current host (works on phones over LAN too).
  baseURL: getDefaultBaseUrl(),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lab_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor to catch Vercel SPA routing returning index.html instead of an API error
api.interceptors.response.use(
  (response) => {
    if (typeof response.data === 'string' && response.data.toLowerCase().includes('<!doctype html>')) {
      return Promise.reject(new Error("API returned an HTML page. Please verify your VITE_API_URL environment variable in Vercel is pointing to your backend."));
    }
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;