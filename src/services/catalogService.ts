import { apiDelete, apiGet, apiPost, apiPatch, apiPut } from "@/config/api";
import type { ApiResponse, PageMeta, PackageItem, PortfolioImage } from "./types";

export interface MasterCategory { _id: string; name: string; isActive: boolean }
export interface ArtistCategoryItem { _id: string; name: string }

export interface ArtistListItem {
  _id: string; name: string; address: string; profileImage?: string; priceFrom: number;
  categories: string[]; coverImage?: string; portfolioCount: number; bio?: string; headline?: string;
}
export interface FeaturedArtist extends Omit<ArtistListItem, "portfolioCount" | "bio"> { bookingCount: number }
export interface ArtistDetail {
  _id: string; name: string; address: string; profileImage?: string; joinedAt?: string; bio: string;
  headline: string; experience: string; worksAt: ("client_home" | "studio")[]; travelFee: number;
  brands: string[]; acceptingBookings: boolean;
  portfolio: PortfolioImage[]; categories: string[]; packages: PackageItem[];
}
export interface ArtistFilters {
  search?: string; location?: string; category?: string; minPrice?: string; maxPrice?: string;
  sort?: string; page?: number;
}

export const catalogService = {
  getCategories: async (all = false) =>
    (await apiGet<ApiResponse<MasterCategory[]>>("/categories", { params: all ? { all: true } : {} })).data.data,
  createCategory: async (name: string) =>
    (await apiPost<{ name: string }, ApiResponse<MasterCategory>>("/categories", { name })).data.data,
  updateCategory: async (id: string, payload: Partial<Pick<MasterCategory, "name" | "isActive">>) =>
    (await apiPatch<typeof payload, ApiResponse<MasterCategory>>(`/categories/${id}`, payload)).data.data,
  deleteCategory: async (id: string) => { await apiDelete(`/categories/${id}`); },

  getMyCategories: async () =>
    (await apiGet<ApiResponse<ArtistCategoryItem[]>>("/artist-categories/me")).data.data,
  addMyCategory: async (name: string) =>
    (await apiPost<{ name: string }, ApiResponse<ArtistCategoryItem>>("/artist-categories", { name })).data.data,
  removeMyCategory: async (id: string) => { await apiDelete(`/artist-categories/${id}`); },

  browseArtists: async (filters: ArtistFilters) => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== "" && v !== undefined));
    const res = await apiGet<ApiResponse<ArtistListItem[]>>("/artists", { params });
    return { data: res.data.data, meta: res.data.meta as PageMeta };
  },
  getFeaturedArtists: async (limit = 5) =>
    (await apiGet<ApiResponse<FeaturedArtist[]>>("/artists/featured", { params: { limit } })).data.data,
  getSavedIds: async () => (await apiGet<ApiResponse<string[]>>("/saved-artists/ids")).data.data,
  getSaved: async () =>
    (await apiGet<ApiResponse<{ _id: string; name: string; address: string; profileImage?: string; categories: string[]; priceFrom: number }[]>>("/saved-artists")).data.data,
  saveArtist: async (id: string) => { await apiPut(`/saved-artists/${id}`, {}); },
  unsaveArtist: async (id: string) => { await apiDelete(`/saved-artists/${id}`); },
  getArtist: async (id: string) => (await apiGet<ApiResponse<ArtistDetail>>(`/artists/${id}`)).data.data,
};
