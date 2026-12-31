import { apiDelete, apiGet, apiPost, apiPut } from '@/config/api';

export type UserRole = 'artist' | 'client' | 'admin';

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message?: string;
  data: T;
}
export type UserStatus = 'active' | 'blocked';

export interface CreateUserPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  profileImage?: string;
  /** Required for clients; artists add it in the profile setup. */
  address?: string;
  role: Exclude<UserRole, "admin">;
}

export interface CreateUserResponse {
  _id?: string;
  name?: string;
  email?: string;
  role?: UserRole;
  status?: UserStatus;
}

export interface CurrentUserProfile {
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

export interface UpdateCurrentUserPayload {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  profileImage?: string;
  password?: string;
}

const createUser = async (
  payload: CreateUserPayload,
): Promise<CreateUserResponse> => {
  const response = await apiPost<CreateUserPayload, ApiResponse<CreateUserResponse>>(
    '/users/create',
    payload,
  );

  return response.data?.data;
};

const getCurrentUser = async (): Promise<CurrentUserProfile> => {
  const response = await apiGet<ApiResponse<CurrentUserProfile>>('/users/me');

  return response.data?.data;
};

const updateCurrentUser = async (
  payload: UpdateCurrentUserPayload,
): Promise<CurrentUserProfile> => {
  const response = await apiPut<
    UpdateCurrentUserPayload,
    ApiResponse<CurrentUserProfile>
  >('/users/me', payload);

  return response.data?.data;
};

const uploadPhoto = async (file: File) => {
  const fd = new FormData();
  fd.append('image', file);
  const response = await apiPost<FormData, ApiResponse<{ profileImage: string }>>('/users/me/photo', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data.data;
};

const removePhoto = async () => {
  await apiDelete('/users/me/photo');
};

export const userService = {
  createUser,
  getCurrentUser,
  updateCurrentUser,
  uploadPhoto,
  removePhoto,
};
