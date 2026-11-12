export const isLocalHost = () =>
  typeof window !== 'undefined' && window?.location?.hostname
    ? location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    : '';

export const cookieDomain = () => {
  return isLocalHost()
    ? 'localhost'
    : (import.meta as any).env?.VITE_COOKIE_DOMAIN
    ? (import.meta as any).env?.VITE_COOKIE_DOMAIN
    : 'http://localhost:8080/';
};

export const MAX_API_TIMEOUT = 300000;

export const AUTH_ACCESS_TOKEN_COOKIE = 'accessToken';
export const AUTH_REFRESH_TOKEN_COOKIE = 'refreshToken';
export const AUTH_USER_COOKIE = 'authUser';