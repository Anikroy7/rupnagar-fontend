import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Clock, DollarSign, ZoomIn, Camera } from "lucide-react";
import type { PortfolioItem } from "@/data/mockData";

interface PortfolioLightboxProps {
  items: PortfolioItem[];
  onBook: (item: PortfolioItem) => void;
}

const portfolioCategories = ["All", "Makeup", "Hair", "Nails", "Skin Care", "Mehendi"];

const PortfolioLightbox = ({ items, onBook }: PortfolioLightboxProps) => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered = activeCategory === "All" ? items : items.filter((i) => i.category === activeCategory);
  const current = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  const navigate = (dir: number) => {
    if (lightboxIndex === null) return;
    const next = lightboxIndex + dir;
    if (next >= 0 && next < filtered.length) setLightboxIndex(next);
  };

  return (
    <>
      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
        {portfolioCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => { setActiveCategory(cat); setLightboxIndex(null); }}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              activeCategory === cat
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Portfolio Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {filtered.map((item, i) => (
          <motion.div
            key={`${item.category}-${i}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="group relative rounded-xl overflow-hidden cursor-pointer"
            onClick={() => setLightboxIndex(i)}
          >
            <img src={item.image} alt={item.name} className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-primary-foreground text-sm font-semibold">{item.name}</p>
                <p className="text-primary-foreground/70 text-xs">{item.category} · ${item.price}</p>
              </div>
              <div className="absolute top-3 right-3">
                <ZoomIn className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-muted-foreground py-8">No portfolio items in this category</p>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {current && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/95 flex flex-col"
            onClick={() => setLightboxIndex(null)}
          >
            <div className="flex items-center justify-between p-4">
              <span className="text-primary-foreground/60 text-sm">{lightboxIndex + 1} / {filtered.length}</span>
              <button onClick={() => setLightboxIndex(null)} className="p-2 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors">
                <X className="h-5 w-5 text-primary-foreground" />
              </button>
            </div>

            <div className="flex-1 flex items-center justify-center px-4 relative" onClick={(e) => e.stopPropagation()}>
              {lightboxIndex > 0 && (
                <button onClick={() => navigate(-1)} className="absolute left-2 sm:left-6 p-2 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 z-10">
                  <ChevronLeft className="h-6 w-6 text-primary-foreground" />
                </button>
              )}

              <motion.img
                key={lightboxIndex}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                src={current.image}
                alt={current.name}
                className="max-h-[60vh] max-w-full rounded-2xl object-contain touch-pinch-zoom"
                style={{ touchAction: "pinch-zoom" }}
              />

              {lightboxIndex < filtered.length - 1 && (
                <button onClick={() => navigate(1)} className="absolute right-2 sm:right-6 p-2 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 z-10">
                  <ChevronRight className="h-6 w-6 text-primary-foreground" />
                </button>
              )}
            </div>

            {/* Service Details Overlay */}
            <div className="p-4 sm:p-6" onClick={(e) => e.stopPropagation()}>
              <div className="glass-card rounded-2xl p-5 max-w-lg mx-auto bg-background">
                <h3 className="font-bold text-foreground text-lg">{current.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{current.category}</p>
                <div className="flex items-center gap-4 mt-3">
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" /> {current.duration}
                  </span>
                  <span className="flex items-center gap-1 text-sm font-bold text-primary">
                    <DollarSign className="h-4 w-4" /> {current.price}
                  </span>
                </div>
                <button
                  onClick={() => { onBook(current); setLightboxIndex(null); }}
                  className="w-full mt-4 py-3 rounded-xl gold-gradient-btn text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <Camera className="h-4 w-4" /> Book This Look
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PortfolioLightbox;
