import { Check, Clock, Mail, MapPin, Phone } from "lucide-react";
import ProfileFacts from "@/components/artist/ProfileFacts";
import { useMyProfile } from "@/hooks/useRooplipi";
import { formatBDT } from "@/lib/utils";
import { packageTitle } from "@/services/types";

const ORDER = ["basic", "premium", "ultimate"];

const MyProfileView = ({ onEdit }: { onEdit?: () => void }) => {
  const { data, isLoading } = useMyProfile();
  if (isLoading || !data) return <p className="text-muted-foreground">Loading profile...</p>;
  const { user, categories, packages, portfolio, headline, bio } = data;
  const sorted = [...packages].sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type));

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row gap-5">
        <div className="w-24 h-24 rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-3xl font-bold shrink-0 overflow-hidden">
          {user.profileImage ? <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" /> : user.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0"><h2 className="text-2xl font-bold text-foreground">{user.name}</h2>{headline && <p className="text-sm text-muted-foreground">{headline}</p>}</div>
            {onEdit && (
              <button onClick={onEdit} className="text-sm px-4 py-1.5 rounded-xl border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors shrink-0">
                Edit profile
              </button>
            )}
          </div>
          <div className="mt-2 space-y-1 text-sm text-muted-foreground">
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {user.address}</p>
            <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> {user.email}</p>
            <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> {user.phone}</p>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {categories.map((c) => (
              <span key={c._id} className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full">{c.name}</span>
            ))}
            {categories.length === 0 && <span className="text-sm text-muted-foreground">No categories added</span>}
          </div>
        </div>
      </div>

      {bio && <p className="text-sm text-muted-foreground">{bio}</p>}
      <ProfileFacts experience={data.experience} worksAt={data.worksAt} travelFee={data.travelFee} brands={data.brands} />

      <div>
        <h3 className="text-lg font-bold text-foreground mb-3">Packages</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          {sorted.map((p) => (
            <div key={p._id} className="glass-card rounded-2xl p-5">
              <h4 className="font-bold text-foreground">{packageTitle(p)}</h4>
              <p className="text-2xl font-bold text-primary mt-1">{formatBDT(p.price)}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><Clock className="h-3 w-3" /> {p.duration}</p>
              {!!p.services?.length && (
                <ul className="mt-3 space-y-1">
                  {p.services.map((s) => <li key={s} className="text-sm text-muted-foreground flex items-start gap-2"><Check className="h-4 w-4 text-secondary shrink-0 mt-0.5" /> {s}</li>)}
                </ul>
              )}
              <p className="text-xs text-secondary-foreground mt-3 flex items-center gap-1"><Check className="h-3 w-3 text-secondary" /> Live for clients</p>
            </div>
          ))}
          {sorted.length === 0 && <p className="text-sm text-muted-foreground">No packages yet.</p>}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-foreground mb-3">Portfolio</h3>
        {portfolio.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {portfolio.map((img) => (
              <img key={img.publicId} src={img.url} alt="Portfolio work" loading="lazy" className="aspect-square object-cover rounded-xl w-full" />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No images uploaded yet.</p>
        )}
      </div>
    </div>
  );
};

export default MyProfileView;
