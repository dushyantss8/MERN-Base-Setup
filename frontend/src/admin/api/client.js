import axios from 'axios';
import config from '@/config';
import { ADMIN_STORAGE_KEYS, ADMIN_ROUTES } from '@/admin/constants';
import { toApiError } from '@/utils/getApiErrorMessage';

const getItem = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return null;
    return JSON.parse(raw);
  } catch {
    return localStorage.getItem(key);
  }
};

const setItem = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const removeItem = (key) => localStorage.removeItem(key);

export const adminStorage = {
  get: getItem,
  set: setItem,
  remove: removeItem,
  clearAuth: () => {
    removeItem(ADMIN_STORAGE_KEYS.ACCESS_TOKEN);
    removeItem(ADMIN_STORAGE_KEYS.REFRESH_TOKEN);
    removeItem(ADMIN_STORAGE_KEYS.USER);
  },
};

const adminApi = axios.create({
  baseURL: `${config.apiBaseUrl}/admin`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

adminApi.interceptors.request.use(
  (request) => {
    const token = getItem(ADMIN_STORAGE_KEYS.ACCESS_TOKEN);
    if (token) request.headers.Authorization = `Bearer ${token}`;
    return request;
  },
  (error) => Promise.reject(toApiError(error))
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

/** Login returns 401 on bad credentials — do not treat as expired token. */
const shouldSkipTokenRefresh = (url = '') =>
  /\/auth\/(login|register|refresh|forgot-password|reset-password|verify-email|otp\/)/.test(url);

adminApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const refreshToken = getItem(ADMIN_STORAGE_KEYS.REFRESH_TOKEN);
    const canRefresh =
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      Boolean(refreshToken) &&
      !shouldSkipTokenRefresh(originalRequest.url || '');

    if (canRefresh) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return adminApi(originalRequest);
          })
          .catch((queueError) => Promise.reject(toApiError(queueError)));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(
          `${config.apiBaseUrl}/auth/refresh`,
          { refreshToken },
          { withCredentials: true }
        );

        const accessToken = data.data.accessToken;
        const newRefresh = data.data.refreshToken;

        setItem(ADMIN_STORAGE_KEYS.ACCESS_TOKEN, accessToken);
        if (newRefresh) setItem(ADMIN_STORAGE_KEYS.REFRESH_TOKEN, newRefresh);

        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return adminApi(originalRequest);
      } catch (refreshError) {
        const normalized = toApiError(refreshError, 'Session expired. Please sign in again.');
        processQueue(normalized, null);
        adminStorage.clearAuth();
        if (typeof window !== 'undefined' && !window.location.pathname.includes(ADMIN_ROUTES.LOGIN)) {
          window.location.href = ADMIN_ROUTES.LOGIN;
        }
        return Promise.reject(normalized);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(toApiError(error));
  }
);

export default adminApi;
