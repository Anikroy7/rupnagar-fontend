import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, ClipboardList, Database, DollarSign, Loader2, Plus, Trash2, TrendingUp, Users } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/Layout";
import { Avatar } from "@/components/client/ui";
import { statusStyles } from "@/components/BookingRow";
import { toast } from "@/components/ui/sonner";
import { useAdminBookings, useAdminStats, useAdminUsers, useMasterCategories } from "@/hooks/useRooplipi";
import { useDebounce } from "@/hooks/useDebounce";
import { apiErrorMessage, formatBDT, formatDate } from "@/lib/utils";
import { catalogService } from "@/services/catalogService";
import { SLOT_LABEL } from "@/services/types";
import type { PageMeta } from "@/services/types";

const tabs = [
  { id: "overview", label: "Overview", icon: TrendingUp },
  { id: "users", label: "Users", icon: Users },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "master", label: "Master Data", icon: Database },
] as const;
type TabId = (typeof tabs)[number]["id"];

const C1 = "hsl(var(--primary))";
const C2 = "hsl(var(--secondary))";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthLabel = (m: string) => `${MONTHS[Number(m.slice(5)) - 1]} ${m.slice(2, 4)}`;

const th = "text-left p-4 font-medium text-muted-foreground whitespace-nowrap";
const td = "p-4 text-foreground";

const Pager = ({ meta, onPage }: { meta?: PageMeta; onPage: (p: number) => void }) =>
  meta && meta.totalPages > 1 ? (
    <div className="flex items-center justify-between p-4 text-sm">
      <span className="text-muted-foreground">{meta.total} total</span>
      <div className="flex items-center gap-2">
        <button disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)} className="px-3 py-1.5 rounded-lg border border-border disabled:opacity-40">Prev</button>
        <span className="text-muted-foreground">{meta.page} / {meta.totalPages}</span>
        <button disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)} className="px-3 py-1.5 rounded-lg border border-border disabled:opacity-40">Next</button>
      </div>
    </div>
  ) : null;

const Overview = () => {
  const { data, isLoading } = useAdminStats();
  if (isLoading || !data) return <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />;
  const t = data.totals;
  const cards = [
    { label: "Total users", value: t.users, icon: Users, sub: `${t.clients} clients · ${t.artists} artists` },
    { label: "Total orders", value: t.bookings, icon: ClipboardList, sub: "excluding cancelled" },
    { label: "Order value", value: formatBDT(t.gross), icon: BarChart3, sub: "gross booking value" },
    { label: "Advance collected", value: formatBDT(t.revenue), icon: DollarSign, sub: "20% advances" },
  ];
  const growth = data.userGrowth.map((g) => ({ ...g, label: monthLabel(g.month) }));
  const byMonth = data.ordersByMonth.map((g) => ({ ...g, label: monthLabel(g.month) }));
  const byDay = data.ordersByDay.map((g) => ({ ...g, label: g.date.slice(5) }));
  const tip = { contentStyle: { background: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontSize: 12 } };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card rounded-2xl p-5">
            <s.icon className="h-5 w-5 text-secondary mb-2" />
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-xs text-primary mt-1">{s.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-bold text-foreground mb-4">User growth (new sign-ups per month)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growth}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} width={28} />
                <Tooltip {...tip} /><Legend />
                <Area type="monotone" dataKey="clients" stackId="1" stroke={C1} fill={C1} fillOpacity={0.35} name="Clients" />
                <Area type="monotone" dataKey="artists" stackId="1" stroke={C2} fill={C2} fillOpacity={0.5} name="Artists" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-bold text-foreground mb-4">Orders per month</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} width={28} />
                <Tooltip {...tip} />
                <Bar dataKey="orders" fill={C1} radius={[6, 6, 0, 0]} name="Orders" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 lg:col-span-2">
          <h3 className="font-bold text-foreground mb-4">Orders — last 30 days</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={byDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" fontSize={11} interval={3} /><YAxis allowDecimals={false} fontSize={11} width={28} />
                <Tooltip {...tip} />
                <Area type="monotone" dataKey="orders" stroke={C1} fill={C1} fillOpacity={0.3} name="Orders" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-bold text-foreground mb-3">Order status</h3>
          {data.statusBreakdown.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
          {data.statusBreakdown.map((s) => (
            <div key={s.status} className="flex justify-between py-1.5 text-sm">
              <span className="capitalize text-muted-foreground">{s.status}</span><b className="text-foreground">{s.count}</b>
            </div>
          ))}
        </div>
        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-bold text-foreground mb-3">Top categories (by artists)</h3>
          {data.topCategories.length === 0 && <p className="text-sm text-muted-foreground">No data yet.</p>}
          {data.topCategories.map((c) => (
            <div key={c.name} className="flex justify-between py-1.5 text-sm">
              <span className="text-muted-foreground">{c.name}</span><b className="text-foreground">{c.artists}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const UsersTab = () => {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const dSearch = useDebounce(search);
  const { data, isLoading } = useAdminUsers({ page, search: dSearch.trim(), role });
  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-4">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name, email, phone, location..." className="flex-1 min-w-[220px] px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
        <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className="px-3 py-2.5 rounded-xl border border-border bg-background text-sm" aria-label="Filter by role">
          <option value="">All roles</option><option value="client">Clients</option><option value="artist">Artists</option><option value="admin">Admins</option>
        </select>
      </div>
      <div className="md:hidden space-y-3">
        {data?.data.map((u) => (
          <div key={u._id} className="glass-card rounded-2xl p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5"><Avatar name={u.name} image={u.profileImage} className="h-9 w-9 rounded-full text-xs" /><p className="font-semibold text-foreground">{u.name}</p></div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize shrink-0">{u.role}</span>
            </div>
            <p className="text-sm text-muted-foreground break-all mt-1">{u.email}</p>
            <p className="text-sm text-muted-foreground">{u.phone} · {u.address}</p>
            <p className="text-xs text-muted-foreground mt-1">Joined {u.createdAt?.slice(0, 10)} · <span className="capitalize">{u.status}</span></p>
          </div>
        ))}
      </div>
      <div className="glass-card rounded-2xl overflow-hidden hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border"><th className={th}>Name</th><th className={th}>Email</th><th className={th}>Phone</th><th className={th}>Location</th><th className={th}>Role</th><th className={th}>Status</th><th className={th}>Joined</th></tr></thead>
            <tbody>
              {data?.data.map((u) => (
                <tr key={u._id} className="border-b border-border/50 hover:bg-muted/30">
                  <td className={`${td} font-medium`}><div className="flex items-center gap-2.5"><Avatar name={u.name} image={u.profileImage} className="h-9 w-9 rounded-full text-xs" />{u.name}</div></td><td className={td}>{u.email}</td><td className={td}>{u.phone}</td><td className={td}>{u.address}</td>
                  <td className={td}><span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary capitalize">{u.role}</span></td>
                  <td className={td}><span className={`text-xs px-2 py-1 rounded-full capitalize ${u.status === "active" ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}>{u.status}</span></td>
                  <td className={`${td} whitespace-nowrap`}>{u.createdAt?.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {isLoading && <p className="p-6 text-center text-muted-foreground">Loading...</p>}
      {!isLoading && !data?.data.length && <p className="p-6 text-center text-muted-foreground">No users found.</p>}
      <div className="glass-card rounded-2xl mt-3 md:mt-0 md:rounded-t-none"><Pager meta={data?.meta} onPage={setPage} /></div>
    </div>
  );
};

const OrdersTab = () => {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminBookings({ page, status });
  const nm = (p: unknown) => (typeof p === "object" && p ? (p as { name?: string }).name ?? "—" : "—");
  return (
    <div>
      <div className="mb-4">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="px-3 py-2.5 rounded-xl border border-border bg-background text-sm" aria-label="Filter by status">
          <option value="">All statuses</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option>
        </select>
      </div>
      <div className="md:hidden space-y-3">
        {data?.data.map((b) => (
          <div key={b._id} className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-muted-foreground">{b.code}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${statusStyles[b.status]}`}>{b.status}</span>
            </div>
            <p className="font-semibold text-foreground mt-1">{nm(b.clientId)} <span className="text-muted-foreground font-normal">→</span> {nm(b.artistId)}</p>
            <p className="text-sm text-muted-foreground">{formatDate(b.date)} · {SLOT_LABEL[b.slot]} · <span className="capitalize">{b.package.type}</span></p>
            <p className="text-sm mt-1"><b className="text-primary">{formatBDT(b.total)}</b> <span className="text-xs text-muted-foreground">(advance {formatBDT(b.advancePaid)})</span></p>
          </div>
        ))}
      </div>
      <div className="glass-card rounded-2xl overflow-hidden hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border"><th className={th}>Booking</th><th className={th}>Client</th><th className={th}>Artist</th><th className={th}>Date & slot</th><th className={th}>Package</th><th className={th}>Total</th><th className={th}>Advance</th><th className={th}>Status</th></tr></thead>
            <tbody>
              {data?.data.map((b) => (
                <tr key={b._id} className="border-b border-border/50 hover:bg-muted/30">
                  <td className={`${td} font-mono text-xs`}>{b.code}</td><td className={td}>{nm(b.clientId)}</td><td className={td}>{nm(b.artistId)}</td>
                  <td className={`${td} whitespace-nowrap`}>{formatDate(b.date)} · {SLOT_LABEL[b.slot]}</td>
                  <td className={`${td} capitalize`}>{b.package.type}</td><td className={td}>{formatBDT(b.total)}</td><td className={td}>{formatBDT(b.advancePaid)}</td>
                  <td className={td}><span className={`text-xs px-2 py-1 rounded-full capitalize ${statusStyles[b.status]}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {isLoading && <p className="p-6 text-center text-muted-foreground">Loading...</p>}
      {!isLoading && !data?.data.length && <p className="p-6 text-center text-muted-foreground">No orders found.</p>}
      <div className="glass-card rounded-2xl mt-3 md:mt-0 md:rounded-t-none"><Pager meta={data?.meta} onPage={setPage} /></div>
    </div>
  );
};

const MasterData = () => {
  const qc = useQueryClient();
  const { data: cats = [], isLoading } = useMasterCategories(true);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ["categories"] });

  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    setBusy(true);
    try { await fn(); await refresh(); if (ok) toast.success(ok); } catch (e) { toast.error(apiErrorMessage(e)); } finally { setBusy(false); }
  };

  return (
    <div className="max-w-2xl">
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-lg font-bold text-foreground mb-1">Categories</h3>
        <p className="text-sm text-muted-foreground mb-4">Artists choose from these when setting up their profile, and clients filter by them.</p>
        <div className="flex gap-2 mb-5">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="New category name..."
            onKeyDown={(e) => e.key === "Enter" && name.trim() && run(async () => { await catalogService.createCategory(name); setName(""); }, "Category added")}
            className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
          <button disabled={!name.trim() || busy} onClick={() => run(async () => { await catalogService.createCategory(name); setName(""); }, "Category added")}
            className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium flex items-center gap-1 disabled:opacity-50"><Plus className="h-4 w-4" /> Add</button>
        </div>
        {isLoading && <p className="text-muted-foreground">Loading...</p>}
        <div className="divide-y divide-border">
          {cats.map((c) => (
            <div key={c._id} className="flex items-center justify-between py-2.5">
              <span className={c.isActive ? "text-foreground" : "text-muted-foreground line-through"}>{c.name}</span>
              <div className="flex items-center gap-3">
                <button disabled={busy} onClick={() => run(() => catalogService.updateCategory(c._id, { isActive: !c.isActive }))}
                  className={`text-xs px-3 py-1 rounded-full ${c.isActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{c.isActive ? "Active" : "Hidden"}</button>
                <button disabled={busy} aria-label={`Delete ${c.name}`} onClick={() => window.confirm(`Delete "${c.name}"?`) && run(() => catalogService.deleteCategory(c._id), "Category deleted")}
                  className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [tab, setTab] = useState<TabId>("overview");
  return (
    <Layout>
      <section className="section-padding">
        <div className="container mx-auto">
          <h1 className="text-2xl font-bold text-foreground mb-6">Admin Dashboard</h1>
          <div className="sticky-tabs flex gap-2 overflow-x-auto scrollbar-hide">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </div>
          {tab === "overview" && <Overview />}
          {tab === "users" && <UsersTab />}
          {tab === "orders" && <OrdersTab />}
          {tab === "master" && <MasterData />}
        </div>
      </section>
    </Layout>
  );
};

export default AdminDashboard;
