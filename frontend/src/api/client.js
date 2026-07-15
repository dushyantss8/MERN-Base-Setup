import axios from 'axios';
import config from '@/config';
import { STORAGE_KEYS } from '@/constants';
import { storage } from '@/utils/storage';
import { toApiError } from '@/utils/getApiErrorMessage';

const api = axios.create({
  baseURL: config.apiBaseUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

api.interceptors.request.use(
  (request) => {
    const token = storage.get(STORAGE_KEYS.ACCESS_TOKEN);
    if (token) {
      request.headers.Authorization = `Bearer ${token}`;
    }
    // Let the browser set multipart boundary for FormData uploads
    if (request.data instanceof FormData) {
      delete request.headers['Content-Type'];
    }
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

/** Login/register/etc. return 401 on bad credentials — do not treat as expired token. */
const shouldSkipTokenRefresh = (url = '') =>
  /\/auth\/(login|register|refresh|forgot-password|reset-password|verify-email|otp\/)/.test(url);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const refreshToken = storage.get(STORAGE_KEYS.REFRESH_TOKEN);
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
            return api(originalRequest);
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

        storage.set(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
        if (newRefresh) storage.set(STORAGE_KEYS.REFRESH_TOKEN, newRefresh);

        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        const normalized = toApiError(refreshError, 'Session expired. Please sign in again.');
        processQueue(normalized, null);
        storage.clearAuth();
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
        return Promise.reject(normalized);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(toApiError(error));
  }
);

export default api;
