import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check } from "lucide-react";
import ChatButton from "@/components/client/ChatButton";
import ClientShell from "@/components/client/ClientShell";
import { Facts, Person, Tag, btn, btnAlt, cardCls, inputCls, labelCls } from "@/components/client/ui";
import ProfileImageUploader from "@/components/ProfileImageUploader";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/context/AuthContext";
import { useChangeBookingStatus, useMyBookings, useSavedArtists } from "@/hooks/useRooplipi";
import { apiErrorMessage, cn, formatBDT, formatDate, formatTimeRange, todayDhaka } from "@/lib/utils";
import type { BookingItem } from "@/services/bookingService";
import { SLOT_LABEL, packageTitle } from "@/services/types";
import { userService } from "@/services/userService";

const TABS = ["Overview", "Bookings", "Payments", "Saved", "Details"] as const;
type Tab = (typeof TABS)[number];

const isOpen = (b: BookingItem) => b.status === "pending" || b.status === "confirmed";
const artistOf = (b: BookingItem) => (typeof b.artistId === "string" || !b.artistId ? null : b.artistId);
const STATUS = {
  pending: { text: "Pending", tone: "gold" }, confirmed: { text: "Confirmed", tone: "ok" },
  completed: { text: "Completed", tone: "ok" }, cancelled: { text: "Cancelled", tone: "off" },
} as const;

const list = "grid gap-2 lg:grid-cols-2 lg:gap-4";
const h2 = "mb-2 mt-5 text-base font-bold lg:text-lg";
const Empty = ({ children }: { children: React.ReactNode }) => <div className={cardCls}><div className="text-muted-foreground">{children}</div></div>;

const BookingCard = ({ b }: { b: BookingItem }) => {
  const change = useChangeBookingStatus();
  const artist = artistOf(b);
  const cancel = () => {
    if (!window.confirm("Cancel this request? Your advance will be refunded in full.")) return;
    change.mutate({ id: b._id, action: "cancel" }, {
      onSuccess: () => toast.success("Cancelled. Your advance will be refunded."),
      onError: (e) => toast.error(apiErrorMessage(e, "Could not cancel")),
    });
  };
  const reached = b.status === "confirmed" ? 2 : 1;

  return (
    <div className={cardCls}>
      <Person name={artist?.name ?? "Artist"} address={artist?.address} image={artist?.profileImage} action={<Tag tone={STATUS[b.status].tone}>{STATUS[b.status].text}</Tag>} />
      <p className="mt-2 text-muted-foreground">
        {formatDate(b.date)}, {SLOT_LABEL[b.slot]} ({formatTimeRange(b.slotStart, b.slotEnd)})<br />
        {packageTitle(b.package)} package, {formatBDT(b.total)}
      </p>
      {b.venue && <p className="text-sm text-muted-foreground">Venue: {b.venue}</p>}
      {isOpen(b) && (
        <ol className="mt-2.5 grid grid-cols-3 gap-1 text-[11.5px] text-muted-foreground">
          {["Advance paid", "Artist accepts", "Service day"].map((s, i) => (
            <li key={s} className={cn("border-t-4 pt-1", i < reached ? "border-ok-foreground font-semibold text-foreground" : "border-border")}>{s}</li>
          ))}
        </ol>
      )}
      <div className="mt-2.5 flex gap-2">
        {artist && <ChatButton artistId={artist._id} className="flex-1" />}
        {b.status === "pending" && <button type="button" onClick={cancel} disabled={change.isPending} className={`${btnAlt} flex-1`}>Cancel</button>}
        {!isOpen(b) && artist && <Link to={`/artist/${artist._id}/book`} className={`${btn} flex-1`}>Book again</Link>}
      </div>
    </div>
  );
};

const Overview = ({ bookings }: { bookings: BookingItem[] }) => {
  const today = todayDhaka();
  const upcoming = bookings.filter((b) => b.date >= today && isOpen(b)).sort((a, b) => (a.date < b.date ? -1 : 1));
  const completed = bookings.filter((b) => b.status === "completed");
  // completed: the whole price is paid. open: only the advance. cancelled: refunded.
  const paid = bookings.reduce((s, b) => s + (b.status === "completed" ? b.total : isOpen(b) ? b.advancePaid : 0), 0);
  const refunded = bookings.filter((b) => b.status === "cancelled").reduce((s, b) => s + b.advancePaid, 0);
  const before = [...new Map(completed.map(artistOf).filter((a) => !!a).map((a) => [a._id, a])).values()];
  const stats = [
    ["Total bookings", bookings.length], ["Completed", completed.length],
    ["Total paid", formatBDT(paid)], ["Refunded", formatBDT(refunded)],
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-4">
        {stats.map(([k, v]) => (
          <div key={k} className={cn("rounded-[14px] border p-3", k === "Total paid" ? "border-[#f0dca6] bg-[#fdf4dc]" : "border-border bg-card")}>
            <p className="text-muted-foreground">{k}</p>
            <p className="text-[1.35rem] font-bold">{v}</p>
          </div>
        ))}
      </div>
      <h2 className={h2}>Upcoming</h2>
      <div className={list}>
        {upcoming.map((b) => <BookingCard key={b._id} b={b} />)}
        {!upcoming.length && <Empty>No upcoming booking.<Link to="/artists" className={`${btn} mt-2.5 w-full`}>Find an artist</Link></Empty>}
      </div>
      <h2 className={h2}>Artists you booked before</h2>
      <div className={list}>
        {before.map((a) => (
          <div key={a._id} className={cardCls}>
            <Person name={a.name} address={a.address} image={a.profileImage} />
            <div className="mt-2.5 flex gap-2">
              <Link to={`/artist/${a._id}`} className={`${btnAlt} flex-1`}>Profile</Link>
              <ChatButton artistId={a._id} className="flex-1" />
              <Link to={`/artist/${a._id}/book`} className={`${btn} flex-1`}>Book</Link>
            </div>
          </div>
        ))}
        {!before.length && <Empty>None yet.</Empty>}
      </div>
    </>
  );
};

const paymentRows = (b: BookingItem): [string, string][] => [
  ["Package price", formatBDT(b.total)],
  ["Advance (20%)", formatBDT(b.advancePaid)],
  ...(b.status === "completed"
    ? [["Paid to artist", formatBDT(b.remaining)], ["Total paid", formatBDT(b.total)]]
    : b.status === "cancelled"
      ? [["Advance refunded", formatBDT(b.advancePaid)], ["Total paid", formatBDT(0)]]
      : [["Due to artist later", formatBDT(b.remaining)]]) as [string, string][],
];

const Saved = () => {
  const { data = [], isLoading, isError } = useSavedArtists();
  if (isLoading) return <Empty>Loading...</Empty>;
  if (isError) return <Empty>Could not load your saved artists.</Empty>;
  if (!data.length) return <Empty>Tap Save on an artist profile to keep it here.</Empty>;
  return (
    <div className={list}>
      {data.map((a) => (
        <div key={a._id} className={cardCls}>
          <Person name={a.name} address={a.address} image={a.profileImage} action={<Link to={`/artist/${a._id}`} aria-label={`View ${a.name}`} className={`${btnAlt} py-1.5`}>View</Link>} />
        </div>
      ))}
    </div>
  );
};

const Details = () => {
  const { user, refreshUserInfo, logout } = useAuth();
  const [form, setForm] = useState({ name: user?.name ?? "", phone: user?.phone ?? "", address: user?.address ?? "" });
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() };
    if (next.name.length < 2 || next.phone.length < 6 || next.address.length < 2) return toast.error("Please fill in all fields.");
    setBusy(true);
    try {
      await userService.updateCurrentUser(next);
      await refreshUserInfo();
      toast.success("Details saved.");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not save"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[560px]">
      <div className={`${cardCls} mb-2.5`}><ProfileImageUploader /></div>
      <form noValidate onSubmit={save} className={`${cardCls} pt-1`}>
        <label className={labelCls}>Full name
          <input value={form.name} maxLength={80} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
        </label>
        <label className={labelCls}>Mobile number
          <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
        </label>
        <label className={labelCls}>Email
          <input value={user?.email ?? ""} readOnly className={`${inputCls} opacity-60`} />
        </label>
        <p className="mt-1 text-sm text-muted-foreground">You sign in with this email, so it can’t be changed here.</p>
        <label className={labelCls}>District and area
          <input value={form.address} maxLength={120} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} />
        </label>
        <button type="submit" disabled={busy} className={`${btn} mt-3 w-full`}>Save changes</button>
      </form>
      <button type="button" onClick={logout} className={`${btnAlt} mt-2.5 w-full`}>Log out</button>
    </div>
  );
};

const BookingHistory = () => {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab: Tab = TABS.find((t) => t.toLowerCase() === params.get("tab")) ?? "Overview";
  const { data: bookings = [], isLoading, isError } = useMyBookings();

  const bookingTab = () => {
    if (isLoading) return <Empty>Loading...</Empty>;
    if (isError) return <Empty>Could not load your bookings. Please refresh the page.</Empty>;
    if (tab === "Overview") return <Overview bookings={bookings} />;
    if (!bookings.length) return <Empty>No bookings yet.</Empty>;
    if (tab === "Bookings") return <div className={list}>{bookings.map((b) => <BookingCard key={b._id} b={b} />)}</div>;
    return (
      <div className={list}>
        {bookings.map((b) => (
          <div key={b._id} className={cardCls}>
            <p className="font-bold">{artistOf(b)?.name ?? "Artist"}</p>
            <p className="mb-1 text-muted-foreground">{formatDate(b.date)}, {STATUS[b.status].text}</p>
            <Facts rows={paymentRows(b)} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <ClientShell>
      <h1 className="mb-2 mt-4 text-2xl font-bold tracking-tight lg:text-3xl">My dashboard</h1>
      <div className="flex items-center gap-3 rounded-[18px] plum-gradient p-[18px] text-white">
        <div className="grid h-[52px] w-[52px] shrink-0 place-items-center overflow-hidden rounded-full bg-secondary font-bold text-secondary-foreground">
          {user?.profileImage ? <img src={user.profileImage} alt="" className="h-full w-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
        </div>
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <p className="font-bold">{user?.name}</p>
          <p className="mb-1 text-white/80">{[user?.phone, user?.email, user?.address].filter(Boolean).join(" · ")}</p>
          {user?.isVerified && <Tag tone="ok"><Check className="mr-0.5 inline h-3 w-3" strokeWidth={3} />Email verified</Tag>}
        </div>
      </div>

      <div className="scrollbar-hide mb-3 mt-2.5 flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <button
            key={t} type="button" aria-pressed={t === tab} onClick={() => setParams(t === "Overview" ? {} : { tab: t.toLowerCase() }, { replace: true })}
            className={cn("shrink-0 border-b-[3px] p-2.5 font-semibold", t === tab ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-primary")}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Saved" ? <Saved /> : tab === "Details" ? <Details /> : bookingTab()}
    </ClientShell>
  );
};

export default BookingHistory;
