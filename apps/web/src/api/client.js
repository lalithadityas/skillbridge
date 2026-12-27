import axios from 'axios';
import { API_BASE_URL, STORAGE_KEYS } from '@/utils/constants';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 65000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem(STORAGE_KEYS.JWT);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

function extractFieldErrors(data) {
  if (!data) return {};
  if (data.fieldErrors && typeof data.fieldErrors === 'object') {
    return data.fieldErrors;
  }
  if (Array.isArray(data.details)) {
    return data.details.reduce((acc, item) => {
      if (item?.field && item?.message) {
        acc[item.field] = item.message;
      }
      return acc;
    }, {});
  }
  return {};
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? null;
    const reqUrl = error.config?.url || '';

    // Do not clear/redirect on failed login attempts
    if (status === 401 && !reqUrl.includes('/auth/login')) {
      sessionStorage.removeItem(STORAGE_KEYS.JWT);
      sessionStorage.removeItem(STORAGE_KEYS.USER);
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        const redirect = encodeURIComponent(window.location.pathname + window.location.search);
        window.location.href = `/login?expired=true&redirect=${redirect}`;
      }
    }

    const data = error.response?.data;
    const isTimeout = error.code === 'ECONNABORTED' || /timeout/i.test(error.message || '');
    const isNetworkError = !error.response && !isTimeout;
    const fallbackMessage = isTimeout
      ? 'The server is taking longer than usual to wake up. Please wait a moment and try again.'
      : isNetworkError
      ? 'Unable to reach the server. It may still be waking up — please try again in a few seconds.'
      : error.message || 'An unexpected error occurred';

    const standardError = {
      status: status || (isTimeout ? 504 : 500),
      message: data?.message || fallbackMessage,
      isTimeout,
      isNetworkError,
      details: Array.isArray(data?.details) ? data.details : [],
      fieldErrors: extractFieldErrors(data),
      raw: error,
    };

    return Promise.reject(standardError);
  },
);
