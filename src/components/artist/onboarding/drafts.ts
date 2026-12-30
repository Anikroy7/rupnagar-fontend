import type { AvailabilitySettings, MyProfile, WorkPlace } from "@/services/artistProfileService";
import type { PackagePayload, PackageType } from "@/services/packageService";
import { SLOT_KEYS, type SlotKey } from "@/services/types";

export const MAX_SERVICES = 12;
export const MAX_PORTFOLIO = 30;
const MAX_INCLUDED = 15;

export interface StepProps<T> { value: T; onChange: (v: T) => void }
export interface PickedImage { file: File; url: string }
export interface AboutDraft {
  photo: PickedImage | null; savedPhoto: string;
  name: string; headline: string; area: string; experience: string; bio: string;
}
export interface WorkDraft { services: string[]; photos: PickedImage[] }
/** `included` is the raw text; it becomes a list when published. */
export interface PackageDraft { type: PackageType; name: string; price: string; duration: string; included: string }
export interface AvailabilityDraft { slots: SlotKey[]; places: WorkPlace[]; fee: string; brands: string }

export const sameText = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** "MAC, Huda, mac" -> ["MAC", "Huda"]. Splits on commas and new lines. */
export const splitList = (text: string) =>
  text.split(/[,\n]+/).map((x) => x.trim()).filter((x, i, all) => x && all.findIndex((y) => sameText(x, y)) === i);

export const aboutFrom = (p: MyProfile): AboutDraft => ({
  photo: null, savedPhoto: p.user.profileImage ?? "",
  name: p.user.name, headline: p.headline, area: p.user.address ?? "", experience: p.experience, bio: p.bio,
});
export const availabilityFrom = (p: MyProfile, a: AvailabilitySettings): AvailabilityDraft => ({
  slots: SLOT_KEYS.filter((k) => !a.offSlots.includes(k)), places: p.worksAt,
  fee: p.travelFee ? String(p.travelFee) : "", brands: p.brands.join(", "),
});
export const emptyPackages = (): PackageDraft[] =>
  ([["basic", "Basic"], ["premium", "Premium"], ["ultimate", "Ultimate"]] as const).map(([type, name]) => ({ type, name, price: "", duration: "", included: "" }));

/** The default name alone does not count as filled in. */
const isUsed = (p: PackageDraft) => !!(p.price || p.duration.trim() || p.included.trim());

export const packagesError = (list: PackageDraft[]): string => {
  const used = list.filter(isUsed);
  if (!used.length) return "Fill in at least one package.";
  for (const p of used) {
    const n = p.name.trim() || p.type;
    if (!(Number(p.price) > 0)) return `${n}: enter a price.`;
    if (!p.duration.trim()) return `${n}: enter a duration.`;
    const items = splitList(p.included);
    if (items.length > MAX_INCLUDED) return `${n}: list up to ${MAX_INCLUDED} included items.`;
    if (items.some((x) => x.length > 80)) return `${n}: keep each included item under 80 characters, separated by commas.`;
  }
  return "";
};
export const packagesPayload = (list: PackageDraft[]): Omit<PackagePayload, "artistId">[] =>
  list.filter(isUsed).map((p) => ({
    type: p.type, name: p.name.trim(), price: Number(p.price), duration: p.duration.trim(), services: splitList(p.included),
  }));
