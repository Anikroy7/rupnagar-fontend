import { useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, CreditCard, Loader2, ShieldCheck, Smartphone } from "lucide-react";
import Layout from "@/components/Layout";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/components/ui/sonner";
import { useArtist, useCreateBooking, useMonthAvailability } from "@/hooks/useRooplipi";
import { apiErrorMessage, formatBDT, formatDate, formatTime } from "@/lib/utils";
import { SLOT_LABEL, packageTitle, type SlotKey } from "@/services/types";
import type { BookingItem } from "@/services/bookingService";

type State = { artistId: string; date: string; slot: SlotKey; packageId: string };
const METHODS = [
  { id: "bkash", label: "bKash", icon: Smartphone },
  { id: "nagad", label: "Nagad", icon: Smartphone },
  { id: "card", label: "Card", icon: CreditCard },
];

const Checkout = () => {
  const state = useLocation().state as State | null;
  const navigate = useNavigate();
  const [method, setMethod] = useState("bkash");
  const { user } = useAuth();
  const [venue, setVenue] = useState(user?.address ?? "");
  const [done, setDone] = useState<BookingItem | null>(null);
  const create = useCreateBooking();

  const { data: artist } = useArtist(state?.artistId);
  const { data: avail } = useMonthAvailability(state?.artistId, state?.date.slice(0, 7) ?? "");
  const pkg = artist?.packages.find((p) => p._id === state?.packageId);
  const slotInfo = useMemo(
    () => (state ? avail?.days.find((d) => d.date === state.date)?.slots[state.slot] : undefined),
    [avail, state],
  );

  if (!state?.artistId || !state.date || !state.slot || !state.packageId) return <Navigate to="/artists" replace />;

  if (done) {
    return (
      <Layout>
        <section className="section-padding">
          <div className="container mx-auto max-w-lg glass-card rounded-2xl p-8 text-center">
            <CheckCircle2 className="h-16 w-16 text-primary mx-auto mb-3" />
            <h1 className="text-2xl font-bold text-foreground">Request sent!</h1>
            <p className="text-sm text-muted-foreground mt-1">Your slot is held while {artist?.name} reviews your request. If they decline, your advance is refunded in full.</p>
            <div className="text-left mt-6 space-y-2 text-sm">
              <Row k="Booking ID" v={<span className="font-mono font-semibold">{done.code}</span>} />
              <Row k="Date" v={formatDate(done.date)} />
              <Row k="Time" v={`${SLOT_LABEL[done.slot]} (${formatTime(done.slotStart)} – ${formatTime(done.slotEnd)})`} />
              <Row k="Package" v={pkg ? packageTitle(pkg) : packageTitle(done.package)} />
              <Row k="Venue" v={done.venue} />
              <Row k="Advance paid" v={formatBDT(done.advancePaid)} />
              <Row k="Pay to artist on the day" v={formatBDT(done.remaining)} />
            </div>
            <Link to="/my-bookings" className="block w-full mt-6 py-3 rounded-xl gold-gradient-btn text-sm font-semibold">View my bookings</Link>
            <Link to="/artists" className="block mt-3 text-sm text-primary font-medium">Browse more artists</Link>
          </div>
        </section>
      </Layout>
    );
  }

  const total = pkg?.price ?? 0;
  const advance = Math.round(total * 0.2);

  const pay = () => {
    if (venue.trim().length < 5) { toast.error("Please enter the venue address"); return; }
    create.mutate(
      { artistId: state.artistId, packageId: state.packageId, date: state.date, slot: state.slot, venue: venue.trim() },
      {
        onSuccess: (b) => { setDone(b); toast.success("Advance paid. Request sent to the artist!"); },
        onError: (e: any) => {
          toast.error(apiErrorMessage(e, "Booking failed"));
          if (e?.response?.status === 409 || e?.response?.status === 400) navigate(`/artist/${state.artistId}`, { replace: true });
        },
      },
    );
  };

  return (
    <Layout>
      <section className="section-padding">
        <div className="container mx-auto max-w-4xl pb-28 md:pb-0">
          <h1 className="text-2xl font-bold text-foreground mb-6">Checkout</h1>
          {!artist || !pkg ? (
            <p className="text-muted-foreground">Loading booking details...</p>
          ) : (
            <div className="grid md:grid-cols-5 gap-6">
              <div className="md:col-span-3 space-y-6 order-2 md:order-1">
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="font-bold text-foreground mb-3">Booking details</h2>
                  <div className="space-y-2 text-sm">
                    <Row k="Artist" v={artist.name} />
                    <Row k="Location" v={artist.address} />
                    <Row k="Date" v={formatDate(state.date)} />
                    <Row k="Time" v={`${SLOT_LABEL[state.slot]}${slotInfo ? ` (${formatTime(slotInfo.start)} – ${formatTime(slotInfo.end)})` : ""}`} />
                    <Row k="Package" v={`${packageTitle(pkg)} · ${pkg.duration}`} />
                  </div>
                  <Link to={`/artist/${artist._id}`} className="text-xs text-primary font-medium mt-3 inline-block">Change selection</Link>
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <h2 className="font-bold text-foreground mb-1">Venue address</h2>
                  <p className="text-xs text-muted-foreground mb-3">Where should the artist come? Include area, road and house/flat number.</p>
                  <input
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    maxLength={300}
                    placeholder="e.g. House 12, Road 5, Mirpur 10, Dhaka"
                    aria-label="Venue address"
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <h2 className="font-bold text-foreground mb-1">Payment</h2>
                  <p className="text-xs text-muted-foreground mb-4">Demo only — no real payment is taken.</p>
                  <div className="grid grid-cols-3 gap-2">
                    {METHODS.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setMethod(m.id)}
                        className={`rounded-xl border-2 p-3 text-sm flex flex-col items-center gap-1 transition-all ${method === m.id ? "border-primary bg-primary/10" : "border-border hover:border-primary"}`}
                      >
                        <m.icon className="h-5 w-5" /> {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 order-1 md:order-2">
                <div className="glass-card rounded-2xl p-6 md:sticky md:top-20">
                  <h2 className="font-bold text-foreground mb-3">Price summary</h2>
                  <div className="space-y-2 text-sm">
                    <Row k="Package price" v={formatBDT(total)} />
                    <Row k="Advance now (20%)" v={<b className="text-primary">{formatBDT(advance)}</b>} />
                    <div className="border-t border-dashed border-border pt-2">
                      <Row k="Remaining (80%), pay to artist on the day" v={formatBDT(total - advance)} />
                    </div>
                  </div>
                  <button
                    onClick={pay}
                    disabled={create.isPending}
                    className="hidden md:flex w-full mt-5 py-3.5 rounded-xl gold-gradient-btn text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {create.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing...</> : `Pay ${formatBDT(advance)}`}
                  </button>
                  <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Your slot is held right away. The artist accepts or declines; a decline refunds you in full.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
      {pkg && (
        <div className="mobile-cta">
          <button onClick={pay} disabled={create.isPending} className="w-full py-3.5 rounded-xl gold-gradient-btn text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
            {create.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing...</> : `Pay ${formatBDT(advance)} advance`}
          </button>
        </div>
      )}
    </Layout>
  );
};

const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="flex justify-between gap-4"><span className="text-muted-foreground">{k}</span><span className="text-foreground text-right">{v}</span></div>
);

export default Checkout;
