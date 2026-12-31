import { Avatar } from "@/components/client/ui";
import { formatBDT, formatDate, formatTime } from "@/lib/utils";
import { SLOT_LABEL, packageTitle } from "@/services/types";
import type { BookingItem } from "@/services/bookingService";

export const statusStyles: Record<BookingItem["status"], string> = {
  pending: "bg-secondary/20 text-secondary-foreground",
  confirmed: "bg-primary/10 text-primary",
  completed: "bg-secondary/20 text-secondary-foreground",
  cancelled: "bg-destructive/10 text-destructive",
};

type Party = { name?: string; profileImage?: string } | string;
const nameOf = (p: Party) => (typeof p === "string" ? "—" : p?.name ?? "—");

/** `who` decides which side of the booking is shown (artist sees the client and vice versa). */
const BookingRow = ({ b, who, actions }: { b: BookingItem; who: "client" | "artist"; actions?: React.ReactNode }) => {
  const party: Party = who === "client" ? b.clientId : b.artistId;
  return (
    <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <Avatar name={typeof party === "string" ? "" : party?.name ?? ""} image={typeof party === "string" ? undefined : party?.profileImage} className="h-11 w-11 rounded-full" />
        <div className="min-w-0">
          <h3 className="font-semibold text-foreground">{nameOf(party)}</h3>
          <p className="text-sm text-muted-foreground">
            {formatDate(b.date)} · {SLOT_LABEL[b.slot]} ({formatTime(b.slotStart)} – {formatTime(b.slotEnd)})
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {packageTitle(b.package)} package · {b.package.duration} · <span className="font-mono">{b.code}</span>
          </p>
          {b.venue && <p className="text-xs text-muted-foreground mt-0.5">Venue: {b.venue}</p>}
          {who === "client" && (b.status === "confirmed" || b.status === "completed") && typeof b.clientId !== "string" && b.clientId?.phone && (
            <p className="text-xs text-muted-foreground mt-0.5">Contact: {b.clientId.phone}</p>
          )}
        </div>
      </div>
      <div className="sm:text-right">
        <p className="font-bold text-primary">{formatBDT(b.total)}</p>
        <p className="text-xs text-muted-foreground">Advance paid {formatBDT(b.advancePaid)} · Due {formatBDT(b.remaining)}</p>
        <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full capitalize ${statusStyles[b.status]}`}>{b.status === "pending" ? "Awaiting artist" : b.status}</span>
        {actions && <div className="flex gap-2 mt-2 sm:justify-end">{actions}</div>}
      </div>
    </div>
  );
};

export default BookingRow;
