import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, DollarSign, MessageCircle, User, Star, TrendingUp, Check, Plus, X, Save, Image as ImageIcon, Trash2 } from "lucide-react";
import Layout from "@/components/Layout";
import { allSkills } from "@/data/mockData";
import { useAuth } from "@/context/AuthContext";
import { useCreateSkill, useDeleteSkill, useGetSkillsByArtistId } from "@/hooks/useSkill";

const stats = [
  { label: "Total Earnings", value: "$2,450", icon: DollarSign, change: "+12%" },
  { label: "Bookings", value: "34", icon: Calendar, change: "+8%" },
  { label: "Messages", value: "127", icon: MessageCircle, change: "+23%" },
  { label: "Rating", value: "4.9", icon: Star, change: "+0.1" },
];

const upcomingBookings = [
  { id: 1, client: "Rabeya Sultana", date: "Dec 25, 2026", package: "Premium", amount: 120, status: "confirmed" as const },
  { id: 2, client: "Sharmin Akter", date: "Dec 28, 2026", package: "Ultimate", amount: 180, status: "pending" as const },
  { id: 3, client: "Maliha Khan", date: "Jan 2, 2027", package: "Basic", amount: 80, status: "confirmed" as const },
  { id: 4, client: "Farzana Begum", date: "Jan 10, 2027", package: "Premium", amount: 120, status: "cancelled" as const },
];

type BookingStatus = "confirmed" | "pending" | "cancelled";
const statusStyles: Record<BookingStatus, string> = {
  confirmed: "bg-primary/10 text-primary",
  pending: "bg-secondary/20 text-secondary-foreground",
  cancelled: "bg-destructive/10 text-destructive",
};

const ArtistDashboard = () => {
  const { user } = useAuth();
  const artistId = user?._id ?? "";
  const { data: artistSkills = [] } = useGetSkillsByArtistId(artistId);
  const { mutate: createSkill } = useCreateSkill();
  const { mutate: deleteSkill } = useDeleteSkill();

  const [tab, setTab] = useState("overview");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    "Bridal Makeup", "Party Makeup", "Hair Styling", "Mehendi (Simple)", "HD Makeup",
  ]);
  const [customSkill, setCustomSkill] = useState("");
  const [packages, setPackages] = useState([
    { name: "Basic", price: 80, duration: "2 hours", services: "Bridal Makeup, Hair Styling, 1 Touch-up" },
    { name: "Premium", price: 120, duration: "4 hours", services: "HD Bridal Makeup, Hair Styling, Draping, 2 Touch-ups, Trial Session" },
    { name: "Ultimate", price: 180, duration: "6 hours", services: "Airbrush Makeup, Hair Styling, Draping, Jewelry Setting, 3 Touch-ups, Trial" },
  ]);
  const [saved, setSaved] = useState(false);
  const [bookingFilter, setBookingFilter] = useState<"all" | BookingStatus>("all");

  // Profile setup: services
  const [services, setServices] = useState([
    { id: 1, name: "Bridal HD Makeup", price: 120, description: "Full bridal look with HD makeup, hair styling and draping." },
  ]);
  const [newService, setNewService] = useState({ name: "", price: "", description: "" });

  // Profile setup: portfolio
  const [portfolio, setPortfolio] = useState<{ id: number; description: string; images: string[] }[]>([]);
  const [newPortfolio, setNewPortfolio] = useState<{ description: string; images: string[] }>({ description: "", images: [] });

  useEffect(() => {
    if (artistSkills.length > 0) {
      setSelectedSkills(artistSkills.map((skill) => skill.name ?? ""));
    }
  }, [artistSkills]);

  const addService = () => {
    if (!newService.name.trim()) return;
    setServices([...services, { id: Date.now(), name: newService.name.trim(), price: Number(newService.price) || 0, description: newService.description.trim() }]);
    setNewService({ name: "", price: "", description: "" });
  };

  const handlePortfolioFiles = (files: FileList | null) => {
    if (!files) return;
    const urls = Array.from(files).map((f) => URL.createObjectURL(f));
    setNewPortfolio((p) => ({ ...p, images: [...p.images, ...urls] }));
  };

  const addPortfolio = () => {
    if (!newPortfolio.description.trim() && newPortfolio.images.length === 0) return;
    setPortfolio([...portfolio, { id: Date.now(), ...newPortfolio }]);
    setNewPortfolio({ description: "", images: [] });
  };


  const toggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      const existingSkill = artistSkills.find((item) => item.name === skill);
      if (existingSkill?._id) {
        deleteSkill(existingSkill._id);
      }
      setSelectedSkills(selectedSkills.filter((s) => s !== skill));
    } else if (selectedSkills.length < 12) {
      if (artistId) {
        createSkill({ name: skill, artistId });
      }
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (trimmed && !selectedSkills.includes(trimmed) && selectedSkills.length < 12) {
      if (artistId) {
        createSkill({ name: trimmed, artistId });
      }
      setSelectedSkills([...selectedSkills, trimmed]);
      setCustomSkill("");
    }
  };

  const updatePackage = (index: number, field: string, value: string | number) => {
    setPackages(packages.map((p, i) => i === index ? { ...p, [field]: value } : p));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: TrendingUp },
    { id: "calendar", label: "Calendar", icon: Calendar },
    { id: "earnings", label: "Earnings", icon: DollarSign },
    { id: "chats", label: "Chats", icon: MessageCircle },
    { id: "profile", label: "Profile Setup", icon: User },
  ];

  const filteredBookings = bookingFilter === "all"
    ? upcomingBookings
    : upcomingBookings.filter((b) => b.status === bookingFilter);

  return (
    <Layout>
      <section className="section-padding">
        <div className="container mx-auto">
          <h1 className="text-2xl font-bold text-foreground mb-6">Artist Dashboard</h1>

          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </div>

          {tab === "overview" && (
            <>
              {/* Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {stats.map((s, i) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-card rounded-2xl p-5"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <s.icon className="h-5 w-5 text-secondary" />
                      <span className="text-xs font-medium text-primary">{s.change}</span>
                    </div>
                    <p className="text-2xl font-bold text-foreground">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Bookings with Status Filter */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-foreground">Bookings</h2>
                <div className="flex gap-1">
                  {(["all", "confirmed", "pending", "cancelled"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setBookingFilter(f)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all capitalize ${
                        bookingFilter === f
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                {filteredBookings.map((b) => (
                  <div key={b.id} className="glass-card rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground">{b.client}</h3>
                      <p className="text-sm text-muted-foreground">{b.date} · {b.package}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">${b.amount}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${statusStyles[b.status]}`}>
                        {b.status}
                      </span>
                    </div>
                  </div>
                ))}
                {filteredBookings.length === 0 && (
                  <p className="text-center text-muted-foreground py-6">No {bookingFilter} bookings</p>
                )}
              </div>
            </>
          )}

          {tab === "profile" && (
            <div className="max-w-2xl space-y-8">
              {/* Skills Management */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-bold text-foreground mb-1">Skills</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Select up to 12 skills ({selectedSkills.length}/12)
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {allSkills.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className={`text-xs px-3 py-1.5 rounded-full transition-all ${
                        selectedSkills.includes(skill)
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:bg-primary/10"
                      }`}
                    >
                      {selectedSkills.includes(skill) && <Check className="h-3 w-3 inline mr-1" />}
                      {skill}
                    </button>
                  ))}
                </div>
                {/* Custom skill input */}
                <div className="flex gap-2">
                  <input
                    placeholder="Add custom skill..."
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addCustomSkill()}
                    className="flex-1 px-4 py-2 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                    maxLength={30}
                  />
                  <button
                    onClick={addCustomSkill}
                    disabled={!customSkill.trim() || selectedSkills.length >= 12}
                    className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                {/* Selected skills tags */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {selectedSkills.map((skill) => (
                    <span key={skill} className="flex items-center gap-1 text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full">
                      {skill}
                      <button onClick={() => setSelectedSkills(selectedSkills.filter((s) => s !== skill))}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* 3 Packages Editor */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Packages</h3>
                <div className="space-y-6">
                  {packages.map((pkg, i) => (
                    <div key={pkg.name} className="border border-border rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-full ${
                          i === 0 ? "bg-muted-foreground" : i === 1 ? "bg-secondary" : "bg-primary"
                        }`} />
                        <h4 className="font-bold text-foreground">{pkg.name} Package</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">Price ($)</label>
                          <input
                            type="number"
                            value={pkg.price}
                            onChange={(e) => updatePackage(i, "price", Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">Duration</label>
                          <input
                            type="text"
                            value={pkg.duration}
                            onChange={(e) => updatePackage(i, "duration", e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">Services (comma-separated)</label>
                        <textarea
                          value={pkg.services}
                          onChange={(e) => updatePackage(i, "services", e.target.value)}
                          rows={2}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none resize-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleSave}
                  className="w-full mt-6 py-3 rounded-xl gold-gradient-btn text-sm font-semibold flex items-center justify-center gap-2"
                >
                  {saved ? (
                    <><Check className="h-4 w-4" /> Saved! Profile Updated</>
                  ) : (
                    <><Save className="h-4 w-4" /> Save & Update Profile</>
                  )}
                </button>
              </div>

              {/* Services */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-bold text-foreground mb-1">My Services</h3>
                <p className="text-sm text-muted-foreground mb-4">Add services with a name, price and description</p>

                <div className="space-y-3 mb-5">
                  {services.map((s) => (
                    <div key={s.id} className="border border-border rounded-xl p-4 flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-semibold text-foreground">{s.name}</h4>
                        {s.description && <p className="text-sm text-muted-foreground mt-0.5">{s.description}</p>}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-bold text-primary">${s.price}</span>
                        <button onClick={() => setServices(services.filter((x) => x.id !== s.id))} className="text-muted-foreground hover:text-destructive transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {services.length === 0 && <p className="text-sm text-muted-foreground">No services added yet.</p>}
                </div>

                <div className="border border-dashed border-border rounded-xl p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      placeholder="Service name"
                      value={newService.name}
                      onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                      className="sm:col-span-2 w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <input
                      placeholder="Price ($)"
                      type="number"
                      value={newService.price}
                      onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                  </div>
                  <textarea
                    placeholder="Description"
                    rows={2}
                    value={newService.description}
                    onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none resize-none"
                  />
                  <button
                    onClick={addService}
                    disabled={!newService.name.trim()}
                    className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-1 disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" /> Add Service
                  </button>
                </div>
              </div>

              {/* Portfolio */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-bold text-foreground mb-1">Portfolio</h3>
                <p className="text-sm text-muted-foreground mb-4">Add work samples with images and a description</p>

                <div className="space-y-4 mb-5">
                  {portfolio.map((p) => (
                    <div key={p.id} className="border border-border rounded-xl p-4">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <p className="text-sm text-foreground">{p.description || "Untitled work"}</p>
                        <button onClick={() => setPortfolio(portfolio.filter((x) => x.id !== p.id))} className="text-muted-foreground hover:text-destructive transition-colors shrink-0">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {p.images.map((img, idx) => (
                          <img key={idx} src={img} alt={p.description || "Portfolio image"} className="aspect-square object-cover rounded-lg w-full" />
                        ))}
                      </div>
                    </div>
                  ))}
                  {portfolio.length === 0 && <p className="text-sm text-muted-foreground">No portfolio items yet.</p>}
                </div>

                <div className="border border-dashed border-border rounded-xl p-4 space-y-3">
                  <textarea
                    placeholder="Describe this work..."
                    rows={2}
                    value={newPortfolio.description}
                    onChange={(e) => setNewPortfolio({ ...newPortfolio, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none resize-none"
                  />
                  <label className="flex flex-col items-center justify-center gap-1 border-2 border-dashed border-border rounded-xl py-6 cursor-pointer hover:border-primary transition-colors">
                    <ImageIcon className="h-6 w-6 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">Upload Images</span>
                    <span className="text-xs text-muted-foreground">JPG, PNG up to 5MB each</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handlePortfolioFiles(e.target.files)} />
                  </label>
                  {newPortfolio.images.length > 0 && (
                    <div className="grid grid-cols-4 gap-2">
                      {newPortfolio.images.map((img, idx) => (
                        <div key={idx} className="relative">
                          <img src={img} alt="Selected portfolio upload" className="aspect-square object-cover rounded-lg w-full" />
                          <button
                            onClick={() => setNewPortfolio({ ...newPortfolio, images: newPortfolio.images.filter((_, i2) => i2 !== idx) })}
                            className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full p-0.5"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={addPortfolio}
                    disabled={!newPortfolio.description.trim() && newPortfolio.images.length === 0}
                    className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-1 disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" /> Add Portfolio Item
                  </button>
                </div>
              </div>
            </div>

          )}

          {/* Placeholder tabs */}
          {tab === "calendar" && (
            <div className="glass-card rounded-2xl p-8 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Calendar view coming soon</p>
            </div>
          )}
          {tab === "earnings" && (
            <div className="glass-card rounded-2xl p-8 text-center">
              <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Earnings analytics coming soon</p>
            </div>
          )}
          {tab === "chats" && (
            <div className="glass-card rounded-2xl p-8 text-center">
              <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Chat management coming soon</p>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default ArtistDashboard;
