import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Shield, MessageCircle, SlidersHorizontal, Search, X, MapPin, Filter } from "lucide-react";
import Layout from "@/components/Layout";
import { artists, categories, districts } from "@/data/mockData";

const Artists = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "";
  const initialSubcategory = searchParams.get("subcategory") || "";

  const [filterLocation, setFilterLocation] = useState("");
  const [filterCategory, setFilterCategory] = useState(initialCategory);
  const [filterSubCategory, setFilterSubCategory] = useState(initialSubcategory);
  const [filterRating, setFilterRating] = useState("");
  const [filterPrice, setFilterPrice] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSidebar, setShowSidebar] = useState(false);

  const filteredDistricts = districts.filter((d) =>
    d.toLowerCase().includes(locationQuery.toLowerCase())
  );

  const selectedCat = categories.find((c) => c.name === filterCategory);

  const filteredArtists = artists.filter((a) => {
    if (filterLocation && a.location !== filterLocation) return false;
    if (filterCategory && !a.skills.some((s) => s.toLowerCase().includes(filterCategory.toLowerCase()))) return false;
    if (filterSubCategory && !a.skills.some((s) => s.toLowerCase().includes(filterSubCategory.toLowerCase()))) return false;
    if (filterRating) {
      const minRating = parseFloat(filterRating);
      if (a.rating < minRating) return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!a.name.toLowerCase().includes(q) && !a.skills.some((s) => s.toLowerCase().includes(q)) && !a.location.toLowerCase().includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (filterPrice === "low") return a.priceFrom - b.priceFrom;
    if (filterPrice === "high") return b.priceFrom - a.priceFrom;
    return 0;
  });

  const clearAll = () => {
    setFilterLocation(""); setFilterCategory(""); setFilterSubCategory("");
    setFilterRating(""); setFilterPrice(""); setLocationQuery(""); setSearchQuery("");
  };

  const hasFilters = filterLocation || filterCategory || filterSubCategory || filterRating || filterPrice;

  // Sidebar filter content (reused in mobile drawer + desktop)
  const FilterContent = () => (
    <div className="space-y-5">
      {/* Location */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1 mb-2">
          <MapPin className="h-3.5 w-3.5" /> Location
        </label>
        <div className="relative">
          <input
            type="text"
            placeholder="Search District..."
            value={locationQuery}
            onChange={(e) => { setLocationQuery(e.target.value); setShowLocationDropdown(true); }}
            onFocus={() => setShowLocationDropdown(true)}
            onBlur={() => setTimeout(() => setShowLocationDropdown(false), 200)}
            className="w-full px-3 py-2.5 rounded-xl border border-border text-sm bg-background focus:ring-2 focus:ring-primary focus:outline-none"
          />
          {showLocationDropdown && locationQuery && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-xl shadow-xl max-h-40 overflow-y-auto z-50">
              {filteredDistricts.slice(0, 8).map((d) => (
                <button
                  key={d}
                  onMouseDown={() => { setLocationQuery(d); setFilterLocation(d); setShowLocationDropdown(false); }}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors"
                >
                  📍 {d}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Rating */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1 mb-2">
          <Star className="h-3.5 w-3.5" /> Rating
        </label>
        <div className="flex flex-wrap gap-2">
          {["4", "4.5", "4.8"].map((r) => (
            <button
              key={r}
              onClick={() => setFilterRating(filterRating === r ? "" : r)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                filterRating === r ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {r}+ ⭐
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">💰 Price</label>
        <div className="flex gap-2">
          {[{ label: "Low → High", value: "low" }, { label: "High → Low", value: "high" }].map((p) => (
            <button
              key={p.value}
              onClick={() => setFilterPrice(filterPrice === p.value ? "" : p.value)}
              className={`flex-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                filterPrice === p.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">🎨 Category</label>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setFilterCategory(filterCategory === c.name ? "" : c.name);
                setFilterSubCategory("");
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                filterCategory === c.name ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        {/* Subcategories with spin animation */}
        <AnimatePresence>
          {selectedCat && (
            <motion.div
              initial={{ opacity: 0, height: 0, rotateX: -15 }}
              animate={{ opacity: 1, height: "auto", rotateX: 0 }}
              exit={{ opacity: 0, height: 0, rotateX: 15 }}
              transition={{ duration: 0.3 }}
              className="mt-3 flex flex-wrap gap-2 overflow-hidden"
            >
              {selectedCat.subcategories.map((sub, idx) => (
                <motion.button
                  key={sub.id}
                  initial={{ opacity: 0, rotate: -10, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  transition={{ delay: idx * 0.06 }}
                  onClick={() => setFilterSubCategory(filterSubCategory === sub.name ? "" : sub.name)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    filterSubCategory === sub.name
                      ? "bg-secondary text-secondary-foreground"
                      : "bg-muted/60 text-muted-foreground hover:bg-secondary/20"
                  }`}
                >
                  {sub.name}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {hasFilters && (
        <button
          onClick={clearAll}
          className="w-full px-4 py-2 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-colors"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <Layout>
      <section className="section-padding">
        <div className="container mx-auto">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search artists, services, locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none shadow-sm"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Browse Artists</h1>
              <p className="text-muted-foreground">{filteredArtists.length} artists available</p>
            </div>
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
          </div>

          <div className="flex gap-6">
            {/* Desktop Sidebar */}
            <div className="hidden lg:block w-64 shrink-0">
              <div className="glass-card rounded-2xl p-5 sticky top-20">
                <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                  <Filter className="h-4 w-4" /> Filters
                </h3>
                <FilterContent />
              </div>
            </div>

            {/* Mobile Filter Drawer */}
            <AnimatePresence>
              {showSidebar && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 lg:hidden"
                >
                  <div className="absolute inset-0 bg-foreground/50" onClick={() => setShowSidebar(false)} />
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{ type: "spring", damping: 25 }}
                    className="absolute left-0 top-0 bottom-0 w-80 bg-background p-6 overflow-y-auto shadow-2xl"
                  >
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="font-bold text-foreground text-lg">Filters</h3>
                      <button onClick={() => setShowSidebar(false)} className="p-1.5 rounded-full hover:bg-muted">
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                    <FilterContent />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Artist Grid */}
            <div className="flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredArtists.map((artist, i) => (
                  <motion.div
                    key={artist.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <Link
                      to={`/artist/${artist.id}`}
                      className="glass-card rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 block"
                    >
                      <div className="relative h-56">
                        <img src={artist.image} alt={artist.name} className="w-full h-full object-cover" />
                        {artist.verified && (
                          <span className="absolute top-3 right-3 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full flex items-center gap-1">
                            <Shield className="h-3 w-3" /> Verified
                          </span>
                        )}
                      </div>
                      <div className="p-5">
                        <h3 className="font-semibold text-foreground text-lg">{artist.name}</h3>
                        <div className="flex items-center gap-1 text-sm mt-1">
                          <Star className="h-4 w-4 text-secondary fill-secondary" />
                          <span className="font-medium">{artist.rating}</span>
                          <span className="text-muted-foreground">({artist.reviews} reviews)</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">📍 {artist.location}</p>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {artist.skills.slice(0, 3).map((s) => (
                            <span key={s} className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full">{s}</span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between mt-4">
                          <span className="font-bold text-primary">From ${artist.priceFrom}</span>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <button className="flex-1 text-sm py-2.5 rounded-xl border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors flex items-center justify-center gap-1">
                            <MessageCircle className="h-4 w-4" /> Chat
                          </button>
                          <button className="flex-1 text-sm py-2.5 rounded-xl gold-gradient-btn">
                            Book Now
                          </button>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>

              {filteredArtists.length === 0 && (
                <div className="text-center py-16">
                  <p className="text-2xl mb-2">🔍</p>
                  <p className="text-muted-foreground">No artists found matching your filters</p>
                  <button onClick={clearAll} className="text-primary text-sm mt-2 font-medium">Clear filters</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Artists;
