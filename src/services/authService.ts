import { apiPost } from '@/config/api';
import { UserRole } from '@/services/userService';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginUser {
  _id?: string;
  name?: string;
  email?: string;
  role?: UserRole;
  profileImage?: string;
  phone?: string;
  address?: string;
  isVerified?: boolean;
  followers?: Array<{ _id?: string; name?: string; profileImage?: string }>;
  following?: Array<{ _id?: string; name?: string; profileImage?: string }>;
}

export interface LoginResponse {
  statusCode: number;
  success: boolean;
  message?: string;
  accessToken?: string;
  refreshToken?: string;
  data: LoginUser;
}

const loginUser = async (
  payload: LoginPayload,
): Promise<LoginResponse> => {
  const response = await apiPost<LoginPayload, LoginResponse>(
    '/auth/signin',
    payload,
  );

  return response.data;
};

const verifyCode = async (payload: { email: string; code: string }): Promise<void> => {
  await apiPost('/auth/verify-code', payload);
};

export const authService = {
  verifyCode,
  loginUser,
};
