import { useState } from "react";
import { motion } from "framer-motion";
import { Users, DollarSign, BarChart3, Settings, TrendingUp, UserCheck, AlertCircle } from "lucide-react";
import Layout from "@/components/Layout";

const adminStats = [
  { label: "Total Artists", value: "1,247", icon: Users, change: "+45 this month" },
  { label: "Total Revenue", value: "$128,450", icon: DollarSign, change: "+18% growth" },
  { label: "Active Bookings", value: "342", icon: BarChart3, change: "87 pending" },
  { label: "Pending Approvals", value: "23", icon: AlertCircle, change: "Review needed" },
];

const recentArtists = [
  { id: 1, name: "Fatima Rahman", location: "Dhaka", status: "active", earnings: 2450 },
  { id: 2, name: "Nusrat Jahan", location: "Chittagong", status: "active", earnings: 1890 },
  { id: 3, name: "Ayesha Khan", location: "Dhaka", status: "pending", earnings: 0 },
  { id: 4, name: "Taslima Begum", location: "Rajshahi", status: "active", earnings: 980 },
];

const AdminDashboard = () => {
  const [tab, setTab] = useState("overview");

  return (
    <Layout>
      <section className="section-padding">
        <div className="container mx-auto">
          <h1 className="text-2xl font-bold text-foreground mb-6">Admin Dashboard</h1>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
            {[
              { id: "overview", label: "Overview", icon: TrendingUp },
              { id: "artists", label: "Artists", icon: UserCheck },
              { id: "payments", label: "Payments", icon: DollarSign },
              { id: "analytics", label: "Analytics", icon: BarChart3 },
              { id: "settings", label: "Settings", icon: Settings },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {adminStats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-5"
              >
                <s.icon className="h-5 w-5 text-secondary mb-2" />
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xs text-primary mt-1">{s.change}</p>
              </motion.div>
            ))}
          </div>

          <h2 className="text-lg font-bold text-foreground mb-4">Recent Artists</h2>
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 font-medium text-muted-foreground">Name</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Location</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                    <th className="text-right p-4 font-medium text-muted-foreground">Earnings</th>
                  </tr>
                </thead>
                <tbody>
                  {recentArtists.map((a) => (
                    <tr key={a.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="p-4 font-medium text-foreground">{a.name}</td>
                      <td className="p-4 text-muted-foreground">{a.location}</td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          a.status === "active" ? "bg-primary/10 text-primary" : "bg-secondary/20 text-secondary-foreground"
                        }`}>{a.status}</span>
                      </td>
                      <td className="p-4 text-right font-medium text-foreground">${a.earnings}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default AdminDashboard;
