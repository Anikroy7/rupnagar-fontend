import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from 'axios';

import {
  getBrowserCookie,
  removeBrowserCookie,
  setBrowserCookie,
} from './cookieInstance.ts';
import { API_BASE_URL } from '@/constants/apiRoutes.ts';
import { MAX_API_TIMEOUT } from '@/constants/constants.ts';

const AUTH_ACCESS_TOKEN_COOKIE = 'accessToken';
const AUTH_REFRESH_TOKEN_COOKIE = 'refreshToken';
const AUTH_HEADER_KEY = 'Authorization';
const REFRESH_ENDPOINT = '/auth/refresh-token';

/**
 * Create axios instance with interceptors
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: MAX_API_TIMEOUT,
  withCredentials: true,
});

axiosInstance.defaults.headers.common['Accept'] = 'application/json';
axiosInstance.defaults.headers.common['Content-Type'] = 'application/json';

axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const authAccessToken = getBrowserCookie(AUTH_ACCESS_TOKEN_COOKIE) as
        | string
        | undefined;

      config.headers[AUTH_HEADER_KEY] = authAccessToken
        ? `Bearer ${authAccessToken}`
        : undefined;

    } catch (error) {
      console.error('Error adding token to request:', error);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshResponse = await axios.post(REFRESH_ENDPOINT, {}, {
          baseURL: API_BASE_URL,
          withCredentials: true,
        });

        const nextAccessToken =
          refreshResponse?.data?.data?.accessToken ||
          refreshResponse?.data?.accessToken;

        if (nextAccessToken) {
          setBrowserCookie(AUTH_ACCESS_TOKEN_COOKIE, nextAccessToken, {
            path: '/',
            secure: window.location.protocol === 'https:',
            sameSite: 'strict',
          });

          originalRequest.headers[AUTH_HEADER_KEY] = `Bearer ${nextAccessToken}`;

          return axiosInstance(originalRequest);
        }

        throw new Error('Access token was not returned from the refresh endpoint.');
      } catch (refreshError) {
        console.error('Token refresh failed, clearing auth cookies:', refreshError);
        removeBrowserCookie(AUTH_ACCESS_TOKEN_COOKIE);
        removeBrowserCookie(AUTH_REFRESH_TOKEN_COOKIE);
        return Promise.reject(refreshError);
      }
    }

    if (error.response?.status === 403) {
      console.error('Access forbidden:', error.response.data);
    }

    if (!error.response) {
      console.error('Network error:', error.message);
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
