import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Search, Star, Shield, MessageCircle, ChevronRight } from "lucide-react";
import { useState } from "react";
import Layout from "@/components/Layout";
import { categories, artists, districts, browseCategories } from "@/data/mockData";
import heroImage from "@/assets/hero-bride.jpg";
import catMakeup from "@/assets/cat-makeup.jpg";
import catHair from "@/assets/cat-hair.jpg";
import catNails from "@/assets/cat-nails.jpg";
import catSkin from "@/assets/cat-skin.jpg";
import catMehendi from "@/assets/cat-mehendi.jpg";
import catOthers from "@/assets/cat-others.jpg";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

const Index = () => {
  const navigate = useNavigate();
  const [searchLocation, setSearchLocation] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<number | null>(null);
  const [heroSearch, setHeroSearch] = useState("");

  const filteredDistricts = districts.filter((d) =>
    d.toLowerCase().includes(locationQuery.toLowerCase())
  );

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchCategory) params.set("category", searchCategory);
    if (searchLocation) params.set("location", searchLocation);
    navigate(`/artists?${params.toString()}`);
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Bridal Beauty" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/50 to-transparent" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <span className="inline-block gold-gradient-btn px-4 py-1.5 rounded-full text-sm mb-6">
              #1 Bridal Marketplace in Bangladesh
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4 leading-tight">
              Your Dream Bridal Look,{" "}
              <span className="text-secondary">5 Minutes Away</span> 💍
            </h1>
            <p className="text-lg text-primary-foreground/80 mb-8">
              Connect with verified bridal makeup artists, hair stylists & mehendi experts near you. Book instantly, pay securely.
            </p>

            {/* Prominent Search Bar */}
            <div className="glass-card rounded-2xl p-3 space-y-2 sm:space-y-0 sm:flex sm:gap-2">
              {/* Quick Search */}
              <div className="relative flex-[2]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search artists, services..."
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              {/* District Autocomplete */}
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="📍 District..."
                  value={locationQuery}
                  onChange={(e) => { setLocationQuery(e.target.value); setShowLocationDropdown(true); }}
                  onFocus={() => setShowLocationDropdown(true)}
                  onBlur={() => setTimeout(() => setShowLocationDropdown(false), 200)}
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                {showLocationDropdown && locationQuery && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-xl shadow-xl max-h-48 overflow-y-auto z-50">
                    {filteredDistricts.slice(0, 10).map((d) => (
                      <button
                        key={d}
                        onMouseDown={() => { setLocationQuery(d); setSearchLocation(d); setShowLocationDropdown(false); }}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-muted transition-colors first:rounded-t-xl last:rounded-b-xl"
                      >
                        📍 {d}
                      </button>
                    ))}
                    {filteredDistricts.length === 0 && (
                      <p className="px-4 py-2.5 text-sm text-muted-foreground">No district found</p>
                    )}
                  </div>
                )}
              </div>
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">💄 Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              <button
                onClick={handleSearch}
                className="gold-gradient-btn px-6 py-3 rounded-xl flex items-center justify-center gap-2"
              >
                <Search className="h-4 w-4" /> Search
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Browse by Category — Premium Cinematic */}
      {(() => {
        const categoryCards = [
          { name: "Makeup", image: catMakeup, link: "/artists?category=Makeup" },
          { name: "Hair", image: catHair, link: "/artists?category=Hair" },
          { name: "Nails", image: catNails, link: "/artists?category=Nails" },
          { name: "Skin Care", image: catSkin, link: "/artists?category=Skin" },
          { name: "Mehendi", image: catMehendi, link: "/artists?category=Mehendi" },
          { name: "Others", image: catOthers, link: "/artists?category=Others" },
        ];
        return (
          <section className="py-16 sm:py-24" style={{ background: "linear-gradient(135deg, #fce4ec 0%, #fef3e8 50%, #fff8e1 100%)" }}>
            <div className="container mx-auto px-4">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-12 sm:mb-16">
                <motion.h2 variants={fadeUp} custom={0} className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-3" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
                  Browse by Category
                </motion.h2>
                <motion.p variants={fadeUp} custom={1} className="text-muted-foreground text-base sm:text-lg max-w-md mx-auto">
                  Find the perfect artist for your needs
                </motion.p>
              </motion.div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {categoryCards.map((cat, i) => (
                  <motion.div
                    key={cat.name}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    custom={i}
                  >
                    <Link to={cat.link} className="block group">
                      <div className="relative h-72 sm:h-80 rounded-[22px] overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-[400ms]">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[400ms] ease-out group-hover:scale-105"
                        />
                        {/* Gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent transition-all duration-[400ms] group-hover:from-black/50 group-hover:via-black/10" />
                        {/* Category name */}
                        <div className="absolute bottom-0 left-0 p-6 sm:p-7">
                          <h3
                            className="text-2xl sm:text-3xl font-bold text-white drop-shadow-lg transition-all duration-[400ms] group-hover:drop-shadow-[0_0_12px_rgba(255,255,255,0.35)]"
                            style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
                          >
                            {cat.name}
                          </h3>
                        </div>
                        {/* Lift effect via translate */}
                        <div className="absolute inset-0 transition-transform duration-[400ms] ease-out group-hover:-translate-y-1" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* Featured Artists */}
      <section className="section-padding bg-muted/50">
        <div className="container mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="flex items-center justify-between mb-10">
            <div>
              <motion.h2 variants={fadeUp} custom={0} className="text-3xl font-bold text-foreground">
                Featured Artists
              </motion.h2>
              <motion.p variants={fadeUp} custom={1} className="text-muted-foreground">
                Top-rated professionals near you
              </motion.p>
            </div>
            <Link to="/artists" className="text-primary font-medium text-sm flex items-center gap-1 hover:gap-2 transition-all">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
            {artists.map((artist, i) => (
              <motion.div
                key={artist.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
              >
                <Link
                  to={`/artist/${artist.id}`}
                  className="glass-card rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 block"
                >
                  <div className="relative h-48">
                    <img src={artist.image} alt={artist.name} className="w-full h-full object-cover" />
                    {artist.verified && (
                      <span className="absolute top-3 right-3 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full flex items-center gap-1">
                        <Shield className="h-3 w-3" /> Verified
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-foreground">{artist.name}</h3>
                    <div className="flex items-center gap-1 text-sm mt-1">
                      <Star className="h-4 w-4 text-secondary fill-secondary" />
                      <span className="font-medium">{artist.rating}</span>
                      <span className="text-muted-foreground">({artist.reviews})</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">📍 {artist.location}</p>
                    <p className="text-sm font-semibold text-primary mt-2">From ${artist.priceFrom}</p>
                    <div className="flex gap-2 mt-3">
                      <button className="flex-1 text-xs py-2 rounded-lg border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors flex items-center justify-center gap-1">
                        <MessageCircle className="h-3 w-3" /> Chat
                      </button>
                      <button className="flex-1 text-xs py-2 rounded-lg gold-gradient-btn">
                        Book
                      </button>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Browse Categories */}
      <section className="section-padding">
        <div className="container mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-10">
            <motion.h2 variants={fadeUp} custom={0} className="text-3xl font-bold text-foreground mb-2">
              Explore Collections
            </motion.h2>
            <motion.p variants={fadeUp} custom={1} className="text-muted-foreground">
              Curated looks for every occasion
            </motion.p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {browseCategories.map((bc, i) => (
              <motion.div
                key={bc.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                className="glass-card rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 group"
              >
                <div className="relative h-56 overflow-hidden">
                  <div className="flex h-full">
                    <img src={bc.images[0]} alt={bc.name} className="w-1/2 h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="w-1/2 grid grid-cols-2 grid-rows-2">
                      {bc.images.slice(1, 5).map((img, j) => (
                        <img key={j} src={img} alt="" className="w-full h-full object-cover" />
                      ))}
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-foreground text-lg">{bc.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{bc.description}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-primary font-medium">{bc.artistCount} artists</span>
                    <Link to="/artists" className="text-xs text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all">
                      Explore <ChevronRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="section-padding">
        <div className="container mx-auto">
          <div className="glass-card rounded-2xl p-8 sm:p-12">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
              {[
                { icon: "👥", label: "5,000+ Happy Brides", sub: "Trusted by thousands across Bangladesh" },
                { icon: "🔒", label: "SSL Secure Payments", sub: "bKash, Nagad, Rocket & more" },
                { icon: "🔄", label: "48hr Refund Policy", sub: "100% money back guarantee" },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                >
                  <span className="text-4xl block mb-3">{item.icon}</span>
                  <h3 className="font-bold text-foreground text-lg">{item.label}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{item.sub}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
