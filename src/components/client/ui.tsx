import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const cardCls = "rounded-[18px] border border-border bg-card p-3.5 shadow-[0_6px_20px_rgba(107,24,64,0.06)]";
const btnBase =
  "inline-flex items-center justify-center gap-1.5 rounded-full border font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed";
export const btn = `${btnBase} border-secondary bg-secondary px-4 py-2.5 text-secondary-foreground hover:bg-[hsl(40,83%,59%)]`;
export const btnAlt = `${btnBase} border-primary bg-card px-4 py-2.5 text-primary hover:bg-accent`;
export const inputCls =
  "mt-1 block w-full min-w-0 rounded-[10px] border border-border bg-card px-3 py-3 text-[15px] font-normal text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring";
export const labelCls = "mt-3 block text-[13.5px] font-semibold";

export const Tag = ({ tone = "gold", children }: { tone?: "gold" | "ok" | "off"; children: ReactNode }) => (
  <span
    className={cn(
      "inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold",
      tone === "gold" && "bg-[#fbefd0] text-[#6f4e00]",
      tone === "ok" && "bg-ok text-ok-foreground",
      tone === "off" && "bg-off text-off-foreground",
    )}
  >
    {children}
  </span>
);

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?";

interface AvatarProps { name: string; image?: string; className?: string }
export const Avatar = ({ name, image, className }: AvatarProps) => (
  <div className={cn("grid h-[52px] w-[52px] shrink-0 place-items-center overflow-hidden rounded-[14px] bg-accent font-bold text-primary", className)}>
    {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : initials(name)}
  </div>
);

interface PersonProps { name: string; address?: string; image?: string; action?: ReactNode }
/** Avatar, name and area, with an optional action on the right. */
export const Person = ({ name, address, image, action }: PersonProps) => (
  <div className="flex items-center gap-3">
    <Avatar name={name} image={image} />
    <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
      <p className="font-bold">{name}</p>
      <p className="text-muted-foreground">{address || "Area not added"}</p>
    </div>
    {action}
  </div>
);

const BANNERS = [
  "radial-gradient(circle at 85% 15%,#f0bc3599 0 28px,#f0bc3533 29px 52px,transparent 53px),linear-gradient(135deg,#b0306f,#6b1840)",
  "radial-gradient(circle at 85% 15%,#f0bc3599 0 28px,#f0bc3533 29px 52px,transparent 53px),linear-gradient(135deg,#7a4f74,#3f2640)",
  "radial-gradient(circle at 85% 15%,#ffe39a99 0 28px,#ffe39a33 29px 52px,transparent 53px),linear-gradient(135deg,#a9712a,#5d3b12)",
];
interface BannerProps { id: string; category?: string; image?: string; className?: string }
/** The artist's photo when there is one, otherwise a colour that stays the same for that artist. */
export const Banner = ({ id, category, image, className }: BannerProps) => (
  <div
    className={cn("flex items-end rounded-xl bg-cover bg-center px-3 py-2.5 font-semibold text-white", className)}
    style={{
      backgroundImage: image
        ? `linear-gradient(to top,rgba(74,16,48,.75),transparent 60%),url("${image}")`
        : BANNERS[(parseInt(id.slice(-4), 16) || 0) % BANNERS.length],
    }}
  >
    {category ? `${category} artist` : "Artist"}
  </div>
);

export const Facts = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1.5">
    {rows.map(([k, v]) => (
      <div key={k} className="contents">
        <dt className="text-muted-foreground">{k}</dt>
        <dd className="text-right font-semibold [overflow-wrap:anywhere]">{v}</dd>
      </div>
    ))}
  </dl>
);
