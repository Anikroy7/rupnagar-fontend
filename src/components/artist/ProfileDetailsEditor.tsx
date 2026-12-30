import { useEffect, useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { useMyProfile, useSaveProfile } from "@/hooks/useRooplipi";
import { apiErrorMessage } from "@/lib/utils";
import { EXPERIENCE_OPTIONS, MAX_BRANDS, QUICK_BRANDS, WORK_PLACE_LABEL, type WorkPlace } from "@/services/artistProfileService";

const input = "w-full mt-1.5 px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40";

/** "About you" + "Service details" from the artist design, saved together. */
const ProfileDetailsEditor = () => {
  const { data } = useMyProfile();
  const save = useSaveProfile();
  const [headline, setHeadline] = useState("");
  const [experience, setExperience] = useState("");
  const [bio, setBio] = useState("");
  const [worksAt, setWorksAt] = useState<WorkPlace[]>([]);
  const [fee, setFee] = useState("");
  const [brands, setBrands] = useState<string[]>([]);
  const [brandInput, setBrandInput] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!data || loaded) return;
    setHeadline(data.headline); setExperience(data.experience); setBio(data.bio);
    setWorksAt(data.worksAt); setFee(data.travelFee ? String(data.travelFee) : ""); setBrands(data.brands);
    setLoaded(true);
  }, [data, loaded]);

  const addBrand = (b: string) => {
    const v = b.trim();
    if (!v || brands.some((x) => x.toLowerCase() === v.toLowerCase())) return;
    if (brands.length >= MAX_BRANDS) return toast.error(`You can add up to ${MAX_BRANDS} brands`);
    setBrands([...brands, v.slice(0, 40)]);
    setBrandInput("");
  };
  const togglePlace = (p: WorkPlace) => setWorksAt(worksAt.includes(p) ? worksAt.filter((x) => x !== p) : [...worksAt, p]);

  const submit = () => {
    const travelFee = fee.trim() === "" ? 0 : Number(fee);
    if (Number.isNaN(travelFee) || travelFee < 0) return toast.error("Travel fee must be 0 or more");
    save.mutate(
      { headline: headline.trim(), experience, bio: bio.trim(), worksAt, travelFee, brands },
      { onSuccess: () => toast.success("Profile details saved"), onError: (e) => toast.error(apiErrorMessage(e, "Could not save")) },
    );
  };

  return (
    <div className="glass-card rounded-2xl p-6 space-y-5">
      <div>
        <h2 className="text-lg font-bold text-foreground">About you</h2>
        <p className="text-sm text-muted-foreground">This is the first thing clients see.</p>
      </div>
      <label className="block text-sm font-medium text-foreground">Headline
        <input className={input} maxLength={60} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Natural bridal looks that last all day" />
        <span className="text-xs text-muted-foreground font-normal">{headline.length}/60</span>
      </label>
      <label className="block text-sm font-medium text-foreground">Experience
        <select className={input} value={experience} onChange={(e) => setExperience(e.target.value)}>
          <option value="">Select</option>
          {EXPERIENCE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium text-foreground">Short bio
        <textarea className={input} rows={3} maxLength={600} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell clients about your style and approach" />
      </label>

      <div className="border-t border-border pt-5">
        <h2 className="text-lg font-bold text-foreground">Service details</h2>
        <p className="text-sm text-muted-foreground mb-3">Clients use this to decide where and how to book you.</p>
        <p className="text-sm font-medium text-foreground mb-2">Where you work</p>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(WORK_PLACE_LABEL) as WorkPlace[]).map((p) => (
            <button
              key={p} type="button" onClick={() => togglePlace(p)} aria-pressed={worksAt.includes(p)}
              className={`rounded-xl border-2 py-3 text-sm transition-all ${worksAt.includes(p) ? "border-primary bg-primary/10 font-semibold" : "border-border hover:border-primary"}`}
            >
              {WORK_PLACE_LABEL[p]}
            </button>
          ))}
        </div>
        <label className="block text-sm font-medium text-foreground mt-4">Travel fee (৳)
          <input className={input} inputMode="numeric" value={fee} onChange={(e) => setFee(e.target.value.replace(/[^\d]/g, ""))} placeholder="e.g. 500" />
          <span className="text-xs text-muted-foreground font-normal">Leave empty or enter 0 if travel is free.</span>
        </label>
        <p className="text-sm font-medium text-foreground mt-4">Makeup brands you use</p>
        <div className="flex flex-wrap gap-2 mt-2">
          {brands.map((b) => (
            <span key={b} className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full">
              {b}
              <button type="button" aria-label={`Remove ${b}`} onClick={() => setBrands(brands.filter((x) => x !== b))}><X className="h-3 w-3" /></button>
            </span>
          ))}
        </div>
        <div className="flex gap-2 mt-2">
          <input className={input + " mt-0"} value={brandInput} onChange={(e) => setBrandInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addBrand(brandInput); } }} placeholder="Add a brand" />
          <button type="button" onClick={() => addBrand(brandInput)} className="px-3 rounded-xl border border-primary text-primary" aria-label="Add brand"><Plus className="h-4 w-4" /></button>
        </div>
        <div className="flex flex-wrap gap-2 mt-2">
          {QUICK_BRANDS.filter((q) => !brands.some((b) => b.toLowerCase() === q.toLowerCase())).map((q) => (
            <button key={q} type="button" onClick={() => addBrand(q)} className="text-xs px-3 py-1 rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary">+ {q}</button>
          ))}
        </div>
      </div>

      <button type="button" onClick={submit} disabled={save.isPending || !loaded} className="w-full py-3 rounded-xl gold-gradient-btn text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
        {save.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : "Save details"}
      </button>
    </div>
  );
};

export default ProfileDetailsEditor;
