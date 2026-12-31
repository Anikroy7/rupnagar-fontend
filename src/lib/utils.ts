import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatBDT = (n: number | undefined | null) =>
  "৳" + Math.round(Number(n) || 0).toLocaleString("en-IN");

/** "YYYY-MM-DD" -> "Mon, 5 Jan 2027" (no timezone shifting: parsed as plain date parts) */
export const formatDate = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
};

/** "07:00" -> "7:00 AM" */
export const formatTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

/** "07:00", "11:00" -> "7–11 AM" */
export const formatTimeRange = (start: string, end: string) => {
  const [a, b] = [start, end].map((t) => formatTime(t).replace(":00", ""));
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a} – ${b}`;
};

export const todayDhaka = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

/** ISO timestamp -> "7:05 PM" in the reader's own time zone */
export const formatClock = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

/** ISO timestamp -> "Today", "Yesterday" or "5 Jan 2027" */
export const formatChatDay = (iso: string) => {
  const date = new Date(iso);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === new Date().toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export const apiErrorMessage = (err: any, fallback = "Something went wrong") =>
  err?.response?.data?.message || err?.message || fallback;
