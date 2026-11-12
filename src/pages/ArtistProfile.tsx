import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, Shield, MessageCircle, Phone, Video, CreditCard, MapPin, ChevronLeft, Check, Clock } from "lucide-react";
import Layout from "@/components/Layout";
import PaymentModal from "@/components/PaymentModal";
import PortfolioLightbox from "@/components/PortfolioLightbox";
import { artists, reviews } from "@/data/mockData";
import { useState } from "react";
import type { PortfolioItem } from "@/data/mockData";

const ArtistProfile = () => {
  const { id } = useParams();
  const artist = artists.find((a) => a.id === Number(id)) || artists[0];
  const [selectedPackage, setSelectedPackage] = useState<number | null>(null);
  const [showPayment, setShowPayment] = useState(false);

  const handleBookLook = (item: PortfolioItem) => {
    // Find matching package or default to first
    const pkgIndex = artist.packages.findIndex((p) => p.price >= item.price) ?? 0;
    setSelectedPackage(pkgIndex >= 0 ? pkgIndex : 0);
    setShowPayment(true);
  };

  return (
    <Layout>
      <section className="section-padding">
        <div className="container mx-auto max-w-5xl">
          <Link to="/artists" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
            <ChevronLeft className="h-4 w-4" /> Back to Artists
          </Link>

          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl p-6 sm:p-8 mb-6"
          >
            <div className="flex flex-col sm:flex-row gap-6">
              <img src={artist.image} alt={artist.name} className="w-32 h-32 rounded-2xl object-cover" />
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-bold text-foreground">{artist.name}</h1>
                  {artist.verified && (
                    <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      <Shield className="h-3 w-3" /> Verified
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Star className="h-5 w-5 text-secondary fill-secondary" />
                  <span className="font-semibold">{artist.rating}</span>
                  <span className="text-muted-foreground text-sm">({artist.reviews} reviews)</span>
                </div>
                <p className="text-muted-foreground mt-2 flex items-center gap-1">
                  <MapPin className="h-4 w-4" /> {artist.location}
                </p>
                <p className="text-sm text-muted-foreground mt-3">{artist.bio}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {artist.skills.map((s) => (
                    <span key={s} className="text-xs bg-muted text-muted-foreground px-3 py-1 rounded-full">{s}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3 mt-6">
              <Link to={`/chat/${artist.id}`} className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors text-sm font-medium">
                <MessageCircle className="h-4 w-4" /> Chat
              </Link>
              <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors text-sm font-medium">
                <Phone className="h-4 w-4" /> Audio Call
              </button>
              <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors text-sm font-medium">
                <Video className="h-4 w-4" /> Video Call
              </button>
              <button
                onClick={() => { setSelectedPackage(0); setShowPayment(true); }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl gold-gradient-btn text-sm font-medium"
              >
                <CreditCard className="h-4 w-4" /> 20% Advance Pay
              </button>
            </div>
          </motion.div>

          {/* Packages */}
          <h2 className="text-xl font-bold text-foreground mb-4">Packages</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {artist.packages.map((pkg, i) => (
              <motion.div
                key={pkg.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`glass-card rounded-2xl p-6 cursor-pointer transition-all duration-300 ${
                  selectedPackage === i
                    ? "ring-2 ring-secondary shadow-lg"
                    : "hover:shadow-md"
                }`}
                onClick={() => setSelectedPackage(i)}
              >
                <h3 className="font-bold text-foreground text-lg">{pkg.name}</h3>
                <p className="text-3xl font-bold text-primary mt-2">${pkg.price}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  <Clock className="h-3 w-3" /> {pkg.duration}
                </p>
                <ul className="mt-4 space-y-2">
                  {pkg.features.map((f) => (
                    <li key={f} className="text-sm text-muted-foreground flex items-start gap-2">
                      <Check className="h-4 w-4 text-secondary shrink-0 mt-0.5" /> {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={(e) => { e.stopPropagation(); setSelectedPackage(i); setShowPayment(true); }}
                  className="w-full mt-4 py-2.5 rounded-xl gold-gradient-btn text-sm"
                >
                  Book Now
                </button>
              </motion.div>
            ))}
          </div>

          {/* Calendar */}
          <h2 className="text-xl font-bold text-foreground mb-4">Availability</h2>
          <div className="glass-card rounded-2xl p-6 mb-8">
            <div className="grid grid-cols-7 gap-2 text-center text-sm">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <span key={d} className="font-medium text-muted-foreground py-2">{d}</span>
              ))}
              {Array.from({ length: 35 }, (_, i) => {
                const day = i - 2;
                const available = day > 0 && day <= 30 && Math.random() > 0.3;
                return (
                  <div
                    key={i}
                    className={`py-2 rounded-lg text-sm ${
                      day <= 0 || day > 30
                        ? ""
                        : available
                        ? "bg-primary/10 text-primary cursor-pointer hover:bg-primary/20"
                        : "bg-destructive/10 text-destructive"
                    }`}
                  >
                    {day > 0 && day <= 30 ? day : ""}
                  </div>
                );
              })}
            </div>
            <div className="flex gap-4 mt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-primary/20" /> Available</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-destructive/20" /> Booked</span>
            </div>
          </div>

          {/* Portfolio with Lightbox */}
          <h2 className="text-xl font-bold text-foreground mb-4">Portfolio</h2>
          <div className="mb-8">
            <PortfolioLightbox items={artist.portfolio} onBook={handleBookLook} />
          </div>

          {/* Reviews */}
          <h2 className="text-xl font-bold text-foreground mb-4">Reviews</h2>
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r.id} className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-foreground">{r.name}</h4>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-secondary fill-secondary" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2">{r.text}</p>
                <p className="text-xs text-muted-foreground mt-2">{r.date}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {showPayment && selectedPackage !== null && (
        <PaymentModal
          artist={artist}
          packageData={artist.packages[selectedPackage]}
          onClose={() => setShowPayment(false)}
        />
      )}
    </Layout>
  );
};

export default ArtistProfile;
