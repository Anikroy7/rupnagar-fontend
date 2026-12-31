import { toast } from "@/components/ui/sonner";
import { IMAGE_ACCEPT, imageError } from "@/lib/images";
import { EXPERIENCE_OPTIONS } from "@/services/artistProfileService";
import { box, field, label } from "./OnboardingShell";
import type { AboutDraft, StepProps } from "./drafts";

const AboutStep = ({ value, onChange }: StepProps<AboutDraft>) => {
  const set = (patch: Partial<AboutDraft>) => onChange({ ...value, ...patch });

  const pickPhoto = (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    const problem = imageError(file);
    if (problem) return void toast.error(problem);
    set({ photo: { file, url: URL.createObjectURL(file) } });
  };
  const shown = value.photo?.url || value.savedPhoto;

  return (
    <div className={`${box} space-y-4`}>
      <div>
        <label className={label}>Logo or profile photo
          <input type="file" accept={IMAGE_ACCEPT} onChange={(e) => pickPhoto(e.target)} className={field} />
        </label>
        {shown && (
          <div className="mt-3 flex items-center gap-3">
            <img src={shown} alt="Profile preview" className="h-20 w-20 rounded-full border-[3px] border-secondary object-cover" />
            {value.photo && (
              <button type="button" onClick={() => set({ photo: null })} className="text-sm font-medium text-primary underline">Remove</button>
            )}
          </div>
        )}
      </div>
      <label className={label}>Name or studio name
        <input className={field} value={value.name} maxLength={80} onChange={(e) => set({ name: e.target.value })} />
      </label>
      <label className={label}>Headline
        <input className={field} value={value.headline} maxLength={60} placeholder="Natural bridal looks that last all day" onChange={(e) => set({ headline: e.target.value })} />
      </label>
      <label className={label}>District and area
        <input className={field} value={value.area} maxLength={120} placeholder="Mirpur, Dhaka" onChange={(e) => set({ area: e.target.value })} />
      </label>
      <label className={label}>Experience
        <select className={field} value={value.experience} onChange={(e) => set({ experience: e.target.value })}>
          <option value="">Select</option>
          {EXPERIENCE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
        </select>
      </label>
      <label className={label}>Short bio
        <textarea className={field} rows={3} maxLength={600} value={value.bio} onChange={(e) => set({ bio: e.target.value })} />
      </label>
    </div>
  );
};

export default AboutStep;
