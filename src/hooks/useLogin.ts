import { useMutation } from '@tanstack/react-query';

import { setBrowserCookie } from '@/config/cookieInstance';
import { authService, LoginResponse } from '@/services/authService';

export const useLogin = () => {
  return useMutation({
    mutationFn: authService.loginUser,
    onSuccess: (response: LoginResponse) => {
      if (response?.accessToken) {
        setBrowserCookie('accessToken', response.accessToken, {
          path: '/',
          secure: window.location.protocol === 'https:',
          sameSite: 'strict',
        });
      }

      if (response?.refreshToken) {
        setBrowserCookie('refreshToken', response.refreshToken, {
          path: '/',
          secure: window.location.protocol === 'https:',
          sameSite: 'strict',
        });
      }

      if (response?.data) {
        setBrowserCookie('authUser', JSON.stringify(response.data), {
          path: '/',
          secure: window.location.protocol === 'https:',
          sameSite: 'strict',
        });
      }
    },
  });
};
