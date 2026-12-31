import { apiGet, apiPatch, apiPost } from "@/config/api";
import type { ApiResponse, PageMeta, SlotKey } from "./types";
import type { PackageItem } from "./types";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type BookingAction = "accept" | "decline" | "complete" | "cancel";

export interface BookingItem {
  _id: string; code: string; date: string; slot: SlotKey; slotStart: string; slotEnd: string;
  total: number; advancePaid: number; remaining: number; status: BookingStatus; venue?: string; cancelledBy?: "client" | "artist";
  paymentStatus: string; createdAt: string;
  package: { packageId: string; type: PackageItem["type"]; name?: string; price: number; duration: string };
  clientId: { _id: string; name: string; email: string; phone: string; profileImage?: string } | string;
  artistId: { _id: string; name: string; address: string; profileImage?: string } | string;
}

export const bookingService = {
  create: async (payload: { artistId: string; packageId: string; date: string; slot: SlotKey; venue: string }) =>
    (await apiPost<typeof payload, ApiResponse<BookingItem>>("/bookings", payload)).data.data,
  changeStatus: async (id: string, action: BookingAction) =>
    (await apiPatch<{ action: BookingAction }, ApiResponse<BookingItem>>(`/bookings/${id}/status`, { action })).data.data,
  mine: async () => (await apiGet<ApiResponse<BookingItem[]>>("/bookings/my")).data.data,
  forArtist: async () => (await apiGet<ApiResponse<BookingItem[]>>("/bookings/artist")).data.data,
  all: async (params: { page?: number; status?: string }) => {
    const res = await apiGet<ApiResponse<BookingItem[]>>("/bookings", { params: { limit: 10, ...params } });
    return { data: res.data.data, meta: res.data.meta as PageMeta };
  },
};
