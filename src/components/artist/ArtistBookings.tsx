import { useState } from "react";
import BookingRow from "@/components/BookingRow";
import { toast } from "@/components/ui/sonner";
import { useArtistBookings, useChangeBookingStatus } from "@/hooks/useRooplipi";
import { apiErrorMessage, todayDhaka } from "@/lib/utils";
import type { BookingAction, BookingItem } from "@/services/bookingService";

const FILTERS = ["all", "pending", "confirmed", "completed", "cancelled"] as const;
const DONE: Record<BookingAction, string> = {
  accept: "Accepted. It is now on your calendar.",
  decline: "Declined. The client's advance will be refunded.",
  complete: "Marked as completed.",
  cancel: "Cancelled.",
};

const ArtistBookings = () => {
  const { data = [], isLoading } = useArtistBookings();
  const change = useChangeBookingStatus();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const today = todayDhaka();
  const list: BookingItem[] = filter === "all" ? data : data.filter((b) => b.status === filter);

  const run = (id: string, action: BookingAction) =>
    change.mutate({ id, action }, {
      onSuccess: () => toast.success(DONE[action]),
      onError: (e) => toast.error(apiErrorMessage(e, "Could not update booking")),
    });

  const btn = "px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-60";
  const actionsFor = (b: BookingItem) => {
    if (b.status === "pending") {
      return (
        <>
          <button disabled={change.isPending} onClick={() => run(b._id, "decline")} className={`${btn} border border-destructive text-destructive`}>Decline</button>
          <button disabled={change.isPending} onClick={() => run(b._id, "accept")} className={`${btn} gold-gradient-btn`}>Accept</button>
        </>
      );
    }
    if (b.status === "confirmed" && b.date <= today) {
      return <button disabled={change.isPending} onClick={() => run(b._id, "complete")} className={`${btn} border border-primary text-primary`}>Mark completed</button>;
    }
    return null;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <h2 className="text-lg font-bold text-foreground">All bookings ({data.length})</h2>
        <div className="flex gap-1 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-all ${
                filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        {isLoading && <p className="text-center text-muted-foreground py-6">Loading bookings...</p>}
        {list.map((b) => <BookingRow key={b._id} b={b} who="client" actions={actionsFor(b)} />)}
        {!isLoading && list.length === 0 && (
          <p className="text-center text-muted-foreground py-8">{filter === "all" ? "No bookings yet." : `No ${filter} bookings.`}</p>
        )}
      </div>
    </div>
  );
};

export default ArtistBookings;
