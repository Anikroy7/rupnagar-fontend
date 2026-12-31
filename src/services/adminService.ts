import { apiGet } from "@/config/api";
import type { ApiResponse, PageMeta } from "./types";

export interface AdminStats {
  totals: { users: number; clients: number; artists: number; bookings: number; revenue: number; gross: number };
  userGrowth: { month: string; clients: number; artists: number }[];
  ordersByMonth: { month: string; orders: number; amount: number }[];
  ordersByDay: { date: string; orders: number }[];
  statusBreakdown: { status: string; count: number }[];
  topCategories: { name: string; artists: number }[];
}
export interface AdminUser {
  _id: string; name: string; email: string; phone: string; address: string; role: string; status: string; createdAt: string; profileImage?: string;
}

export const adminService = {
  stats: async () => (await apiGet<ApiResponse<AdminStats>>("/admin/stats")).data.data,
  users: async (params: { page?: number; search?: string; role?: string }) => {
    const clean = Object.fromEntries(Object.entries({ limit: 10, ...params }).filter(([, v]) => v !== "" && v !== undefined));
    const res = await apiGet<ApiResponse<AdminUser[]>>("/users", { params: clean });
    return { data: res.data.data, meta: res.data.meta as PageMeta };
  },
};
