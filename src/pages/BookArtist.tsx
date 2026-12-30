import { useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import ClientShell from "@/components/client/ClientShell";
import { Person, btn, cardCls, inputCls, labelCls } from "@/components/client/ui";
import { toast } from "@/components/ui/sonner";
import { useArtist, useCreateBooking, useMonthAvailability } from "@/hooks/useRooplipi";
import { apiErrorMessage, formatBDT, formatTimeRange, todayDhaka } from "@/lib/utils";
import { SLOT_KEYS, SLOT_LABEL, packageTitle, sortPackages, type SlotKey } from "@/services/types";

const BookArtist = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const today = todayDhaka();
  const { data: artist, isLoading } = useArtist(id);
  const [date, setDate] = useState("");
  const [pickedSlot, setPickedSlot] = useState<SlotKey | "">("");
  const [pickedPkg, setPickedPkg] = useState("");
  const [venue, setVenue] = useState("");
  const [error, setError] = useState("");
  const create = useCreateBooking();

  const isPast = !!date && date < today;
  const { data: avail, refetch, isError: availError } = useMonthAvailability(date && !isPast ? id : undefined, date.slice(0, 7));
  const day = avail?.days.find((d) => d.date === date);
  const isFree = (k: SlotKey) => day?.slots[k].state === "free";
  // keep the client's choice while it is free, otherwise fall to the first free slot
  const slot = pickedSlot && isFree(pickedSlot) ? pickedSlot : SLOT_KEYS.find(isFree) ?? "";
  const packages = sortPackages(artist?.packages ?? []);
  const pkg = packages.find((p) => p._id === pickedPkg) ?? packages[0];
  const advance = Math.round((pkg?.price ?? 0) * 0.2);

  if (!artist || !artist.acceptingBookings || !pkg) {
    return (
      <ClientShell narrow backTo={artist ? `/artist/${id}` : "/artists"}>
        <div className={`${cardCls} mt-3`}>
          <p className="text-muted-foreground">
            {isLoading ? "Loading..." : artist ? "This artist is not accepting new bookings right now." : "This artist could not be found."}
          </p>
        </div>
      </ClientShell>
    );
  }

  const slotHint = !date ? "Pick a date to see free times."
    : isPast ? "Pick today or a later date."
    : availError ? "Could not load free times. Please try again."
    : !day ? "Checking free times..."
    : !slot ? "No free time on this date. Please pick another date." : "";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (create.isPending) return;
    if (!date || isPast) return setError("Please check: Date");
    if (!slot) return setError(slotHint);
    if (venue.trim().length < 5) return setError("Please enter the full venue address.");
    setError("");
    // Payment is not connected yet: the server records the 20% advance as paid.
    create.mutate(
      { artistId: artist._id, packageId: pkg._id, date, slot, venue: venue.trim() },
      {
        onSuccess: () => {
          toast.success("Request sent. Waiting for the artist to accept.");
          navigate("/my-bookings", { replace: true });
        },
        onError: (err) => {
          setError(apiErrorMessage(err, "Booking failed. Please try again."));
          refetch(); // the slot may have just been taken
        },
      },
    );
  };

  return (
    <ClientShell narrow backTo={`/artist/${artist._id}`}>
      <h1 className="mb-1 mt-4 text-2xl font-bold tracking-tight">Book your date</h1>
      <form noValidate onSubmit={submit} className={`${cardCls} mt-2 md:p-6`}>
        <Person name={artist.name} address={artist.address} image={artist.profileImage} />
        <label className={labelCls}>Date
          <input type="date" min={today} value={date} onChange={(e) => { setDate(e.target.value); setError(""); }} className={inputCls} />
        </label>
        <label className={labelCls}>Time
          <select value={slot} disabled={!slot} onChange={(e) => setPickedSlot(e.target.value as SlotKey)} className={`${inputCls} disabled:opacity-60`}>
            {!slot && <option value="">Select</option>}
            {day && SLOT_KEYS.map((k) => (
              <option key={k} value={k} disabled={!isFree(k)}>
                {SLOT_LABEL[k]}, {formatTimeRange(day.slots[k].start, day.slots[k].end)}{isFree(k) ? "" : day.slots[k].state === "booked" ? " (booked)" : " (not available)"}
              </option>
            ))}
          </select>
        </label>
        {slotHint && <p className="mt-1 text-sm text-muted-foreground">{slotHint}</p>}
        <label className={labelCls}>Package
          <select value={pkg._id} onChange={(e) => setPickedPkg(e.target.value)} className={inputCls}>
            {packages.map((p) => <option key={p._id} value={p._id}>{packageTitle(p)}, {formatBDT(p.price)}</option>)}
          </select>
        </label>
        <label className={labelCls}>Venue address
          <input value={venue} maxLength={300} onChange={(e) => setVenue(e.target.value)} className={inputCls} />
        </label>
        <p className="mt-2.5 text-muted-foreground">
          Pay now {formatBDT(advance)}. Pay the artist later {formatBDT(pkg.price - advance)}. Full refund if either side cancels.
        </p>
        {error && <p role="alert" className="mt-2 font-semibold text-destructive">{error}</p>}
        <button type="submit" disabled={create.isPending} className={`${btn} mt-2.5 w-full`}>
          {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Pay advance (demo)
        </button>
      </form>
    </ClientShell>
  );
};

export default BookArtist;
