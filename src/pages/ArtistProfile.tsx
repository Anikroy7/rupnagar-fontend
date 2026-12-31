import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Heart, X } from "lucide-react";
import ChatButton from "@/components/client/ChatButton";
import ClientShell from "@/components/client/ClientShell";
import { Banner, Facts, Person, btn, btnAlt, cardCls } from "@/components/client/ui";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/context/AuthContext";
import { useArtist, useSavedIds, useToggleSaved } from "@/hooks/useRooplipi";
import { apiErrorMessage, cn, formatBDT } from "@/lib/utils";
import { packageTitle, sortPackages } from "@/services/types";

/** Worded for the client: "studio" is the artist's studio, not theirs. */
const PLACE = { client_home: "Your home", studio: "artist’s studio" } as const;

const ArtistProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const isClient = isAuthenticated && user?.role === "client";
  const { data: artist, isLoading } = useArtist(id);
  const { data: savedIds = [] } = useSavedIds(isClient);
  const toggleSaved = useToggleSaved();
  const [lightbox, setLightbox] = useState<number | null>(null);
  const packages = useMemo(() => sortPackages(artist?.packages ?? []), [artist]);

  if (!artist) {
    return (
      <ClientShell backTo="/artists">
        <div className={`${cardCls} mt-3`}>
          <p className="text-muted-foreground">{isLoading ? "Loading artist..." : "This artist could not be found."}</p>
        </div>
      </ClientShell>
    );
  }

  const isSaved = savedIds.includes(artist._id);
  const save = () => {
    if (!isAuthenticated) return navigate("/login", { state: { from: `/artist/${artist._id}` } });
    toggleSaved.mutate({ id: artist._id, saved: isSaved }, { onError: (e) => toast.error(apiErrorMessage(e, "Could not save")) });
  };
  const facts: [string, string][] = [
    ["Experience", artist.experience],
    ["Works at", artist.worksAt.map((w) => PLACE[w]).join(" or ").replace(/^a/, "A")],
    ["Travel fee", artist.travelFee > 0 ? formatBDT(artist.travelFee) : "Free"],
    ["Products", artist.brands.join(", ")],
    ["Services", artist.categories.join(", ")],
  ];
  const canBook = artist.acceptingBookings && packages.length > 0;
  const h2 = "mb-2 mt-5 text-base font-bold lg:text-lg";

  return (
    <ClientShell backTo="/artists">
      <Banner id={artist._id} category={artist.categories[0]} image={artist.portfolio[0]?.url} className="my-2.5 h-40 lg:h-64" />

      <div className="lg:grid lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className={`${cardCls} lg:sticky lg:top-4`}>
          <Person name={artist.name} address={artist.address} image={artist.profileImage} />
          {artist.headline && <p className="mt-2.5 text-muted-foreground">{artist.headline}</p>}
          {artist.bio && <p className="mt-1 whitespace-pre-line text-muted-foreground">{artist.bio}</p>}
          <div className="mt-2"><Facts rows={facts.filter(([, v]) => v)} /></div>
          {(!isAuthenticated || isClient) && (
            <button type="button" onClick={save} disabled={toggleSaved.isPending} aria-pressed={isSaved} className={`${btnAlt} mt-2.5 w-full`}>
              <Heart className={cn("h-4 w-4", isSaved && "fill-current")} /> {isSaved ? "Saved" : "Save"}
            </button>
          )}
        </div>

        <div className="min-w-0 lg:-mt-5">
          <h2 className={h2}>Portfolio</h2>
          {artist.portfolio.length ? (
            <div className="grid grid-cols-3 gap-1.5 lg:gap-2.5">
              {artist.portfolio.map((img, i) => (
                <button key={img.publicId} type="button" onClick={() => setLightbox(i)} className="aspect-square overflow-hidden rounded-[10px] bg-muted hover:opacity-90">
                  <img src={img.url} alt={`${artist.name} work ${i + 1}`} loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : <div className={cardCls}><p className="text-muted-foreground">No photos yet.</p></div>}

          <h2 className={h2}>Packages</h2>
          <div className="space-y-2">
            {packages.map((p) => (
              <div key={p._id} className={`${cardCls} flex items-center gap-3`}>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{packageTitle(p)}</p>
                  {!!p.services?.length && <p className="text-muted-foreground">{p.services.join(", ")}</p>}
                  <p className="text-sm text-muted-foreground">{p.duration}</p>
                </div>
                <p className="font-bold">{formatBDT(p.price)}</p>
              </div>
            ))}
            {!packages.length && <div className={cardCls}><p className="text-muted-foreground">No packages yet.</p></div>}
          </div>
        </div>
      </div>

      {(!isAuthenticated || isClient) && (
        <div className="sticky bottom-[58px] z-30 mt-2 bg-background pb-2 pt-1">
          {!artist.acceptingBookings && <p className="mb-1 text-center text-sm text-muted-foreground">This artist is not accepting new bookings right now.</p>}
          <div className="flex gap-2 lg:ml-auto lg:max-w-md">
            <ChatButton artistId={artist._id} label="Chat" className="flex-1" />
            {canBook
              ? <Link to={`/artist/${artist._id}/book`} className={`${btn} flex-1`}>Book now</Link>
              : <button type="button" disabled className={`${btn} flex-1`}>Book now</button>}
          </div>
        </div>
      )}

      {lightbox !== null && artist.portfolio[lightbox] && (
        <div role="dialog" aria-label="Portfolio photo" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 text-white" onClick={() => setLightbox(null)}>
          <button type="button" className="absolute right-4 top-4 p-2" aria-label="Close"><X className="h-6 w-6" /></button>
          {lightbox > 0 && (
            <button type="button" className="absolute left-2 p-2" aria-label="Previous" onClick={(e) => { e.stopPropagation(); setLightbox(lightbox - 1); }}><ChevronLeft className="h-8 w-8" /></button>
          )}
          <img src={artist.portfolio[lightbox].url} alt={`${artist.name} work ${lightbox + 1}`} className="max-h-[85vh] max-w-full rounded-xl" onClick={(e) => e.stopPropagation()} />
          {lightbox < artist.portfolio.length - 1 && (
            <button type="button" className="absolute right-2 p-2" aria-label="Next" onClick={(e) => { e.stopPropagation(); setLightbox(lightbox + 1); }}><ChevronRight className="h-8 w-8" /></button>
          )}
        </div>
      )}
    </ClientShell>
  );
};

export default ArtistProfile;
