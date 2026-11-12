import { apiDelete, apiGet, apiPost } from '@/config/api';

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message?: string;
  data: T;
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

const createSkill = async (payload: SkillPayload): Promise<SkillResponse> => {
  const response = await apiPost<SkillPayload, ApiResponse<SkillResponse>>(
    '/skills/create',
    payload,
  );

  return response.data?.data;
};

const getSkillsByArtistId = async (
  artistId: string,
): Promise<SkillResponse[]> => {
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

export const skillService = {
  createSkill,
  getSkillsByArtistId,
  deleteSkill,
};
