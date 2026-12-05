/**
 * Axios HTTP client configured for DriveTN API
 * - Automatically injects X-Platform: mobile header
 * - Automatically injects Authorization: Bearer token from SecureStore
 * - Automatically refreshes tokens on 401 errors
 */

import axios, { type AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';

import { API_HEADERS, API_URL, PLATFORM_VALUE, STORAGE_KEYS } from '@/lib/constants';

// Create axios instance with base configuration
const client = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    [API_HEADERS.PLATFORM]: PLATFORM_VALUE,
  },
});

// Request interceptor: inject access token from SecureStore
client.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
      if (token) {
        config.headers[API_HEADERS.AUTHORIZATION] = `Bearer ${token}`;
      }
    } catch {
      // Silently fail if we can't read the token
      // The request will proceed without authentication
    }
    return config;
  },
  (error: Error) => Promise.reject(error),
);

// Response interceptor: handle 401 errors with automatic token refresh
let isRefreshing = false;
let failedQueue: {
  resolve: (value: string) => void;
  reject: (reason: unknown) => void;
}[] = [];

const processQueue = (error: unknown, token: string | null = null): void => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    // Don't retry if it's not a 401 or if it's already a retry
    if (error.response?.status !== 401 || (originalRequest as { _retry?: boolean })._retry) {
      return Promise.reject(error);
    }

    // If a refresh is already in progress, queue this request
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers[API_HEADERS.AUTHORIZATION] = `Bearer ${token}`;
          return client(originalRequest);
        })
        .catch((err: unknown) => {
          const error = err instanceof Error ? err : new Error('Request failed');
          return Promise.reject(error);
        });
    }

    // Mark this request as a retry
    (originalRequest as { _retry?: boolean })._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);

      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      // Call refresh endpoint
      const { data } = await axios.post<{
        status: 'authenticated';
        accessToken: string;
        refreshToken: string;
      }>(
        `${API_URL}/auth/refresh`,
        { refreshToken },
        {
          headers: {
            [API_HEADERS.PLATFORM]: PLATFORM_VALUE,
          },
        },
      );

      // Store new tokens
      await SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, data.accessToken);
      await SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, data.refreshToken);

      // Process queued requests
      processQueue(null, data.accessToken);

      // Retry original request with new token
      originalRequest.headers[API_HEADERS.AUTHORIZATION] = `Bearer ${data.accessToken}`;
      return await client(originalRequest);
    } catch (refreshError: unknown) {
      // Refresh failed, logout user
      const error = refreshError instanceof Error ? refreshError : new Error('Refresh failed');
      processQueue(error, null);

      // Clear tokens
      await SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
      await SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN);

      // Redirect to login
      router.replace('/login');

      return await Promise.reject(error);
    } finally {
      isRefreshing = false;
    }
  },
);

export default client;
