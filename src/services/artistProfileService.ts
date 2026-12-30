import { apiDelete, apiGet, apiPost, apiPut } from "@/config/api";
import type { ApiResponse, PackageItem, PortfolioImage, SlotKey, SlotTime, DayInfo } from "./types";

export type WorkPlace = "client_home" | "studio";
export const WORK_PLACE_LABEL: Record<WorkPlace, string> = { client_home: "Client’s home", studio: "My studio" };
export const EXPERIENCE_OPTIONS = ["Less than 1 year", "1–3 years", "3–5 years", "5+ years"];
export const QUICK_BRANDS = ["MAC", "Huda Beauty", "Kryolan", "Maybelline", "L’Oréal"];
export const MAX_BRANDS = 15;
export type ProfilePatch = Partial<Pick<MyProfile, "bio" | "headline" | "experience" | "worksAt" | "travelFee" | "brands" | "acceptingBookings">>;

export interface MyProfile {
  user: { _id: string; name: string; email: string; phone: string; address: string; profileImage?: string; createdAt?: string };
  bio: string;
  headline: string;
  experience: string;
  worksAt: WorkPlace[];
  travelFee: number;
  brands: string[];
  acceptingBookings: boolean;
  portfolio: PortfolioImage[];
  categories: { _id: string; name: string }[];
  packages: PackageItem[];
  isSetupComplete: boolean;
}
export interface AvailabilitySettings {
  slots: Record<SlotKey, SlotTime>;
  weeklyOff: number[];
  /** Slots the artist never works in. */
  offSlots: SlotKey[];
}
export interface MonthAvailability { settings: AvailabilitySettings; days: DayInfo[] }

export const artistProfileService = {
  getMine: async () => (await apiGet<ApiResponse<MyProfile>>("/artist-profile/me")).data.data,
  saveProfile: async (patch: ProfilePatch) =>
    (await apiPut<ProfilePatch, ApiResponse<MyProfile>>("/artist-profile/me", patch)).data.data,
  uploadPhoto: async (file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    const res = await apiPost<FormData, ApiResponse<{ profileImage: string }>>("/artist-profile/photo", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.data;
  },
  uploadPortfolio: async (files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append("images", f));
    const res = await apiPost<FormData, ApiResponse<PortfolioImage[]>>("/artist-profile/portfolio", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.data;
  },
  deletePortfolioImage: async (publicId: string) =>
    (await apiDelete<ApiResponse<PortfolioImage[]>>("/artist-profile/portfolio", { params: { publicId } })).data.data,

  getMyAvailability: async () =>
    (await apiGet<ApiResponse<AvailabilitySettings>>("/availability/me")).data.data,
  saveAvailability: async (payload: Partial<AvailabilitySettings>) =>
    (await apiPut<typeof payload, ApiResponse<AvailabilitySettings>>("/availability/me", payload)).data.data,
  saveDate: async (date: string, payload: { closedAll: boolean; closedSlots: SlotKey[] }) =>
    (await apiPut<typeof payload, ApiResponse<unknown>>(`/availability/me/date/${date}`, payload)).data.data,
  getMonth: async (artistId: string, month: string) =>
    (await apiGet<ApiResponse<MonthAvailability>>(`/availability/artist/${artistId}`, { params: { month } })).data.data,
};
