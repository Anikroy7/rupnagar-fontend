export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message?: string;
  data: T;
  meta?: PageMeta;
}
export interface PageMeta { page: number; limit: number; total: number; totalPages: number }
export type SlotKey = "morning" | "noon" | "evening";
export const SLOT_KEYS: SlotKey[] = ["morning", "noon", "evening"];
export const SLOT_LABEL: Record<SlotKey, string> = { morning: "Morning", noon: "Afternoon", evening: "Evening" };
export type SlotTime = { start: string; end: string };
export type SlotState = "free" | "booked" | "closed";
export type DayStatus = "free" | "full" | "closed" | "past";
export interface DayInfo {
  date: string;
  status: DayStatus;
  slots: Record<SlotKey, { state: SlotState; start: string; end: string }>;
}
export interface PackageItem { _id: string; type: "basic" | "premium" | "ultimate"; name?: string; services?: string[]; duration: string; price: number }
/** Custom package name, or the tier name for packages saved before names existed. */
export const packageTitle = (p: Pick<PackageItem, "type" | "name">) => p.name || p.type[0].toUpperCase() + p.type.slice(1);
export interface PortfolioImage { url: string; publicId: string }
const PACKAGE_ORDER: PackageItem["type"][] = ["basic", "premium", "ultimate"];
export const sortPackages = (list: PackageItem[]) =>
  [...list].sort((a, b) => PACKAGE_ORDER.indexOf(a.type) - PACKAGE_ORDER.indexOf(b.type));
