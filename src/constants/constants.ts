export const isLocalHost = () =>
  typeof window !== 'undefined' && window?.location?.hostname
    ? location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    : '';

export const cookieDomain = (): string | undefined => {
  if (isLocalHost()) return 'localhost';
  // production: host-only cookie unless a shared domain is configured
  return (import.meta as any).env?.VITE_COOKIE_DOMAIN || undefined;
};

export const MAX_API_TIMEOUT = 300000;

export const AUTH_ACCESS_TOKEN_COOKIE = 'accessToken';
export const AUTH_REFRESH_TOKEN_COOKIE = 'refreshToken';
export const AUTH_USER_COOKIE = 'authUser';