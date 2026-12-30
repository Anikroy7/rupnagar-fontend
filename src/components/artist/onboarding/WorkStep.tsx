import { X } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { useMasterCategories } from "@/hooks/useRooplipi";
import { IMAGE_ACCEPT, imageError } from "@/lib/images";
import type { PortfolioImage } from "@/services/types";
import { box, chip, field, label } from "./OnboardingShell";
import { MAX_PORTFOLIO, MAX_SERVICES, sameText, type PickedImage, type StepProps, type WorkDraft } from "./drafts";

interface Props extends StepProps<WorkDraft> {
  saved: PortfolioImage[];
  onDeleteSaved: (publicId: string) => void;
  busy: boolean;
}

const WorkStep = ({ value, onChange, saved, onDeleteSaved, busy }: Props) => {
  const { data: master = [], isLoading, isError } = useMasterCategories();
  // include services the artist added earlier that are not in the master list
  const names = [...master.map((c) => c.name), ...value.services.filter((s) => !master.some((c) => sameText(c.name, s)))];

  const toggle = (name: string) => {
    const on = value.services.some((s) => sameText(s, name));
    if (!on && value.services.length >= MAX_SERVICES) return void toast.error(`You can pick up to ${MAX_SERVICES} services`);
    onChange({ ...value, services: on ? value.services.filter((s) => !sameText(s, name)) : [...value.services, name] });
  };

  const pick = (input: HTMLInputElement) => {
    const ok: PickedImage[] = [];
    Array.from(input.files ?? []).forEach((file) => {
      const problem = imageError(file);
      if (problem) toast.error(problem);
      else ok.push({ file, url: URL.createObjectURL(file) });
    });
    input.value = "";
    const room = MAX_PORTFOLIO - saved.length - value.photos.length;
    if (ok.length > room) toast.error(`Portfolio can hold up to ${MAX_PORTFOLIO} images`);
    onChange({ ...value, photos: [...value.photos, ...ok.slice(0, Math.max(room, 0))] });
  };

  const thumb = (key: string, url: string, remove: () => void) => (
    <div key={key} className="relative">
      <img src={url} alt="Portfolio photo" className="aspect-square w-full rounded-lg object-cover" />
      <button type="button" disabled={busy} onClick={remove} aria-label="Remove photo" className="absolute right-1 top-1 rounded-full bg-background/90 p-1.5 text-destructive">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  return (
    <>
      <div className={box}>
        <p className="mb-2 text-muted-foreground">Services you offer</p>
        <div className="flex flex-wrap gap-2">
          {names.map((n) => {
            const on = value.services.some((s) => sameText(s, n));
            return <button key={n} type="button" aria-pressed={on} onClick={() => toggle(n)} className={`${chip(on)} rounded-full`}>{n}</button>;
          })}
        </div>
        {isLoading && <p className="text-sm text-muted-foreground">Loading services...</p>}
        {isError && <p className="text-sm text-destructive">Could not load services. Please refresh the page.</p>}
      </div>
      <div className={box}>
        <label className={label}>Portfolio photos (6 or more, shared with client permission)
          <input type="file" multiple accept={IMAGE_ACCEPT} onChange={(e) => pick(e.target)} className={field} />
        </label>
        {saved.length + value.photos.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {saved.map((p) => thumb(p.publicId, p.url, () => onDeleteSaved(p.publicId)))}
            {value.photos.map((p) => thumb(p.url, p.url, () => onChange({ ...value, photos: value.photos.filter((x) => x !== p) })))}
          </div>
        )}
      </div>
    </>
  );
};

export default WorkStep;
