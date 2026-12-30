import { apiGet, apiPost, apiPut } from '@/config/api';

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message?: string;
  data: T;
}

export type PackageType = 'basic' | 'premium' | 'ultimate';

export interface PackagePayload {
  type: PackageType;
  name?: string;
  services?: string[];
  duration: string;
  price: number;
  artistId: string;
}

export interface PackageResponse {
  _id?: string;
  type?: PackageType;
  name?: string;
  services?: string[];
  duration?: string;
  price?: number;
  artistId?: string;
}

const createPackage = async (payload: PackagePayload): Promise<PackageResponse> => {
  const response = await apiPost<PackagePayload, ApiResponse<PackageResponse>>(
    '/packages/create',
    payload,
  );

  return response.data?.data;
};

const getPackagesByArtistId = async (
  artistId: string,
): Promise<PackageResponse[]> => {
  const response = await apiGet<ApiResponse<PackageResponse[]>>(
    `/packages/artist/${artistId}`,
  );

  return response.data?.data;
};

const updatePackage = async (
  packageId: string,
  payload: Partial<PackagePayload>,
): Promise<PackageResponse> => {
  const response = await apiPut<Partial<PackagePayload>, ApiResponse<PackageResponse>>(
    `/packages/${packageId}`,
    payload,
  );

  return response.data?.data;
};

/** Creates or updates by tier, so it is safe to run again after a partial failure. */
const savePackages = async (artistId: string, items: Omit<PackagePayload, 'artistId'>[]) => {
  const existing = await getPackagesByArtistId(artistId);
  return Promise.all(
    items.map((item) => {
      const id = existing.find((p) => p.type === item.type)?._id;
      return id ? updatePackage(id, item) : createPackage({ ...item, artistId });
    }),
  );
};

export const packageService = {
  savePackages,
  createPackage,
  getPackagesByArtistId,
  updatePackage,
};
