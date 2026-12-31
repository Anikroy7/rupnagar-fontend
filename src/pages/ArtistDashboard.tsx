import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, ClipboardList, DollarSign, Link2, LogOut, MessageCircle, Pencil, Settings, Star, TrendingUp, User } from "lucide-react";
import Layout from "@/components/Layout";
import BookingRow from "@/components/BookingRow";
import ComingSoon from "@/components/ComingSoon";
import ArtistBookings from "@/components/artist/ArtistBookings";
import CalendarManager from "@/components/artist/CalendarManager";
import CategoryManager from "@/components/artist/CategoryManager";
import MyProfileView from "@/components/artist/MyProfileView";
import PackagesEditor from "@/components/artist/PackagesEditor";
import ProfileDetailsEditor from "@/components/artist/ProfileDetailsEditor";
import PortfolioManager from "@/components/artist/PortfolioManager";
import ProfileImageUploader from "@/components/ProfileImageUploader";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/context/AuthContext";
import { useUnreadCount } from "@/hooks/useChat";
import { useArtistBookings, useMyProfile, useSaveProfile } from "@/hooks/useRooplipi";
import { formatBDT, todayDhaka } from "@/lib/utils";

const tabs = [
  { id: "overview", label: "Overview", icon: TrendingUp },
  { id: "profile", label: "My Profile", icon: User },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "bookings", label: "Bookings", icon: ClipboardList },
  { id: "earnings", label: "Earnings", icon: DollarSign },
  { id: "chats", label: "Chats", icon: MessageCircle },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "edit", label: "Edit Profile", icon: Pencil },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

type TabId = (typeof tabs)[number]["id"];

const ArtistDashboard = () => {
  const [params, setParams] = useSearchParams();
  const tab: TabId = tabs.find((t) => t.id === params.get("tab"))?.id ?? "overview";
  const setTab = (id: TabId) => setParams(id === "overview" ? {} : { tab: id }, { replace: true });
  const unread = useUnreadCount();
  const navigate = useNavigate();
  const { data: bookings = [] } = useArtistBookings();
  const { data: profile } = useMyProfile();
  const save = useSaveProfile();
  const { user, logout } = useAuth();
  const accepting = profile?.acceptingBookings !== false;
  const setAccepting = (v: boolean) =>
    save.mutate({ acceptingBookings: v }, {
      onSuccess: () => toast.success(v ? "You are accepting new bookings" : "New bookings are paused"),
      onError: () => toast.error("Could not update"),
    });
  const copyLink = async () => {
    const url = `${window.location.origin}/artist/${profile?.user._id ?? user?._id ?? ""}`;
    try { await navigator.clipboard.writeText(url); toast.success("Profile link copied"); } catch { toast.info(url); }
  };

  const today = todayDhaka();
  const active = bookings.filter((b) => b.status !== "cancelled");
  const pending = bookings.filter((b) => b.status === "pending");
  const toCollect = active.filter((b) => b.status === "confirmed" || b.status === "pending").reduce((s, b) => s + b.remaining, 0);
  const upcoming = active.filter((b) => b.date >= today).sort((a, b) => (a.date < b.date ? -1 : 1));

  const stats = [
    { label: "New requests", value: String(pending.length), icon: ClipboardList },
    { label: "Upcoming", value: String(upcoming.length), icon: Calendar },
    { label: "To collect from clients", value: formatBDT(toCollect), icon: DollarSign },
    { label: "Advance received", value: formatBDT(active.reduce((s, b) => s + b.advancePaid, 0)), icon: TrendingUp },
  ];

  return (
    <Layout>
      <section className="section-padding">
        <div className="container mx-auto">
          <h1 className="text-2xl font-bold text-foreground mb-6">Artist Dashboard</h1>

          <div className="sticky-tabs flex gap-2 overflow-x-auto scrollbar-hide">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => (t.id === "chats" ? navigate("/messages") : setTab(t.id))}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                <t.icon className="h-4 w-4" /> {t.label}
                {t.id === "chats" && unread > 0 && (
                  <span aria-label={`${unread} unread`} className="rounded-full bg-secondary px-1.5 text-xs text-secondary-foreground">{unread}</span>
                )}
              </button>
            ))}
          </div>

          {tab === "overview" && (
            <>
              <div className="glass-card rounded-2xl p-4 mb-6 flex items-center justify-between gap-3 flex-wrap">
                <label className="flex items-center gap-3 text-sm font-medium text-foreground cursor-pointer">
                  <input type="checkbox" className="h-5 w-5 accent-[hsl(var(--primary))]" checked={accepting} disabled={save.isPending || !profile} onChange={(e) => setAccepting(e.target.checked)} />
                  Accepting new bookings
                </label>
                <button onClick={copyLink} className="text-sm flex items-center gap-1.5 text-primary font-medium"><Link2 className="h-4 w-4" /> Copy profile link</button>
              </div>
              {pending.length > 0 && (
                <button onClick={() => setTab("bookings")} className="w-full text-left mb-6 rounded-2xl bg-secondary/20 text-secondary-foreground px-4 py-3 text-sm font-medium">
                  You have {pending.length} new booking request{pending.length > 1 ? "s" : ""} waiting. Review them →
                </button>
              )}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {stats.map((s, i) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card rounded-2xl p-5">
                    <s.icon className="h-5 w-5 text-secondary mb-2" />
                    <p className="text-2xl font-bold text-foreground">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </motion.div>
                ))}
              </div>
              <h2 className="text-lg font-bold text-foreground mb-4">Upcoming bookings</h2>
              <div className="space-y-3">
                {upcoming.slice(0, 5).map((b) => <BookingRow key={b._id} b={b} who="client" />)}
                {upcoming.length === 0 && <p className="text-muted-foreground py-4">No upcoming bookings. Keep your calendar open to get booked.</p>}
              </div>
            </>
          )}

          {tab === "profile" && <MyProfileView onEdit={() => setTab("edit")} />}
          {tab === "calendar" && <CalendarManager />}
          {tab === "bookings" && <ArtistBookings />}
          {tab === "earnings" && (
            <ComingSoon icon={DollarSign} title="Earnings analytics" text="Payout tracking and earnings reports are coming soon." />
          )}
          {tab === "chats" && <Navigate to="/messages" replace />}
          {tab === "reviews" && (
            <ComingSoon icon={Star} title="Client reviews" text="Clients will be able to review you after a completed booking. Coming soon." />
          )}
          {tab === "settings" && (
            <div className="glass-card rounded-2xl p-6 max-w-xl space-y-4">
              <h2 className="text-lg font-bold text-foreground">Settings</h2>
              <label className="flex items-center gap-3 text-sm text-foreground cursor-pointer">
                <input type="checkbox" className="h-5 w-5 accent-[hsl(var(--primary))]" checked={accepting} disabled={save.isPending || !profile} onChange={(e) => setAccepting(e.target.checked)} />
                Accepting new bookings
              </label>
              <p className="text-sm text-muted-foreground">
                Booking policy: clients pay a 20% advance. If either side cancels before the service, the full advance is refunded.
              </p>
              <button onClick={logout} className="w-full py-2.5 rounded-xl border border-border text-sm font-medium flex items-center justify-center gap-2 hover:bg-muted"><LogOut className="h-4 w-4" /> Log out</button>
            </div>
          )}
          {tab === "edit" && (
            <div className="max-w-3xl space-y-6">
              <div className="glass-card rounded-2xl p-6">
                <h2 className="mb-1 text-lg font-bold text-foreground">Your logo</h2>
                <p className="mb-4 text-sm text-muted-foreground">Clients see it on your profile, in search, bookings and chat.</p>
                <ProfileImageUploader />
              </div>
              <ProfileDetailsEditor />
              <CategoryManager />
              <div className="glass-card rounded-2xl p-6"><PackagesEditor /></div>
              <PortfolioManager />
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default ArtistDashboard;
