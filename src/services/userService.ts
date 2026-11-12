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
  address: string;
  role: UserRole;
  status?: UserStatus;
  isDeleted?: boolean;
  isVerified?: boolean;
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

export interface SkillPayload {
  name: string;
  artistId: string;
}

export interface SkillResponse {
  _id?: string;
  name?: string;
  artistId?: string;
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

const createSkill = async (payload: SkillPayload): Promise<SkillResponse> => {
  const response = await apiPost<SkillPayload, ApiResponse<SkillResponse>>(
    '/skills/create',
    payload,
  );

  return response.data?.data;
};

const getSkillsByArtistId = async (artistId: string): Promise<SkillResponse[]> => {
  const response = await apiGet<ApiResponse<SkillResponse[]>>(
    `/skills/artist/${artistId}`,
  );

  return response.data?.data;
};

const deleteSkill = async (skillId: string): Promise<SkillResponse> => {
  const response = await apiDelete<ApiResponse<SkillResponse>>(
    `/skills/${skillId}`,
  );

  return response.data?.data;
};

export const userService = {
  createUser,
  getCurrentUser,
  updateCurrentUser,
  createSkill,
  getSkillsByArtistId,
  deleteSkill,
};
