import { BadgeCheck, Briefcase, Home, Palette, Wallet } from "lucide-react";
import { formatBDT } from "@/lib/utils";
import { WORK_PLACE_LABEL, type WorkPlace } from "@/services/artistProfileService";

type Facts = { experience?: string; worksAt?: WorkPlace[]; travelFee?: number; brands?: string[] };

/** Experience / where they work / travel fee / brands, shown on both the public and own profile. */
const ProfileFacts = ({ experience, worksAt = [], travelFee = 0, brands = [] }: Facts) => {
  const rows = [
    experience && { icon: Briefcase, k: "Experience", v: experience },
    worksAt.length > 0 && { icon: Home, k: "Works at", v: worksAt.map((w) => WORK_PLACE_LABEL[w]).join(", ") },
    { icon: Wallet, k: "Travel fee", v: travelFee > 0 ? formatBDT(travelFee) : "Free" },
    brands.length > 0 && { icon: Palette, k: "Products used", v: brands.join(", ") },
    { icon: BadgeCheck, k: "Booking policy", v: "20% advance. Fully refunded if either side cancels." },
  ].filter(Boolean) as { icon: typeof Home; k: string; v: string }[];
  return (
    <dl className="glass-card rounded-2xl p-5 grid sm:grid-cols-2 gap-x-8 gap-y-3">
      {rows.map((r) => (
        <div key={r.k} className="flex items-start gap-3">
          <r.icon className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
          <div><dt className="text-xs text-muted-foreground">{r.k}</dt><dd className="text-sm text-foreground">{r.v}</dd></div>
        </div>
      ))}
    </dl>
  );
};

export default ProfileFacts;
