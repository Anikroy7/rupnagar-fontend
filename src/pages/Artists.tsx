import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import ClientShell from "@/components/client/ClientShell";
import { Banner, Person, Tag, btn, btnAlt, cardCls, inputCls } from "@/components/client/ui";
import { useAuth } from "@/context/AuthContext";
import { useBrowseArtists, useMasterCategories, useMyBookings } from "@/hooks/useRooplipi";
import { useDebounce } from "@/hooks/useDebounce";
import { cn, formatBDT } from "@/lib/utils";

const Artists = () => {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const isClient = user?.role === "client";
  const { data: masterCategories = [] } = useMasterCategories();
  const { data: bookings = [] } = useMyBookings(isClient);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  // set by the district picker on the landing page
  const [location, setLocation] = useState(params.get("location") ?? "");
  const [page, setPage] = useState(1);
  const dSearch = useDebounce(search);

  // honour ?category= from the home page, but only if it is a real master category
  useEffect(() => {
    const wanted = params.get("category");
    const match = masterCategories.find((c) => c.name.toLowerCase() === wanted?.toLowerCase());
    if (match) setCategory(match.name);
  }, [params, masterCategories]);
  useEffect(() => setPage(1), [dSearch, category, location]);

  const { data, isLoading, isError } = useBrowseArtists({ search: dSearch.trim(), category, location, page });
  const artists = data?.data ?? [];
  const meta = data?.meta;
  const bookedBefore = new Set(
    bookings.filter((b) => b.status === "completed").map((b) => (typeof b.artistId === "string" ? b.artistId : b.artistId?._id)),
  );
  const pill = (on: boolean) => cn(on ? btn : btnAlt, "shrink-0 rounded-full py-1.5", on && "border-primary bg-primary text-primary-foreground hover:bg-primary/90");

  return (
    <ClientShell>
      <h1 className="mt-4 text-2xl font-bold tracking-tight lg:text-3xl">{user?.name ? `Hello, ${user.name.split(" ")[0]}` : "Hello"}</h1>
      <p className="mt-0.5 text-muted-foreground">Find your makeup artist</p>
      <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, area or service" aria-label="Search" className={inputCls} />

      <div className="scrollbar-hide my-2.5 flex gap-2 overflow-x-auto py-0.5 lg:flex-wrap">
        {location && (
          <button type="button" onClick={() => setLocation("")} aria-label={`Remove ${location}`} className={pill(true)}>{location} <X className="h-3.5 w-3.5" /></button>
        )}
        <button type="button" aria-pressed={!category} onClick={() => setCategory("")} className={pill(!category)}>All</button>
        {masterCategories.map((c) => (
          <button key={c._id} type="button" aria-pressed={category === c.name} onClick={() => setCategory(c.name)} className={pill(category === c.name)}>{c.name}</button>
        ))}
      </div>

      <div className="grid gap-2.5 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {isLoading && [0, 1, 2].map((i) => <div key={i} className={`${cardCls} h-[222px] animate-pulse`} />)}
        {artists.map((a) => {
          const shown = category || a.categories[0];
          return (
            <article key={a._id} className={cardCls}>
              <Banner id={a._id} category={shown} image={a.coverImage} className="mb-3 h-24 lg:h-36" />
              <Person
                name={a.name} address={a.address} image={a.profileImage}
                action={<Link to={`/artist/${a._id}`} aria-label={`View ${a.name}`} className={`${btn} py-1.5`}>View</Link>}
              />
              <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-muted-foreground">
                {shown && <Tag>{shown}</Tag>} From {formatBDT(a.priceFrom)}
                {bookedBefore.has(a._id) && <Tag tone="ok">Booked before</Tag>}
              </p>
            </article>
          );
        })}
      </div>
      {isError && <div className={cardCls}><p className="text-destructive">Could not load artists. Please try again.</p></div>}
      {!isLoading && !isError && artists.length === 0 && <div className={cardCls}><p className="text-muted-foreground">No artist found.</p></div>}

      {meta && meta.totalPages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          <button type="button" disabled={page <= 1} onClick={() => { setPage(page - 1); window.scrollTo(0, 0); }} className={btnAlt}>Previous</button>
          <span className="text-sm text-muted-foreground">Page {meta.page} of {meta.totalPages}</span>
          <button type="button" disabled={page >= meta.totalPages} onClick={() => { setPage(page + 1); window.scrollTo(0, 0); }} className={btnAlt}>Next</button>
        </div>
      )}
    </ClientShell>
  );
};

export default Artists;
