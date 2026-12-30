import { box, field, label } from "./OnboardingShell";
import type { PackageDraft, StepProps } from "./drafts";

const PackagesStep = ({ value, onChange }: StepProps<PackageDraft[]>) => {
  const set = (type: string, patch: Partial<PackageDraft>) => onChange(value.map((p) => (p.type === type ? { ...p, ...patch } : p)));
  return (
    <>
      {value.map((p) => (
        <div key={p.type} className={`${box} space-y-4`}>
          <label className={label}>Package name
            <input className={field} maxLength={40} value={p.name} onChange={(e) => set(p.type, { name: e.target.value })} />
          </label>
          <label className={label}>Price (৳)
            <input className={field} inputMode="numeric" maxLength={8} value={p.price} onChange={(e) => set(p.type, { price: e.target.value.replace(/\D/g, "") })} />
          </label>
          <label className={label}>Duration
            <input className={field} maxLength={40} placeholder="4 hours" value={p.duration} onChange={(e) => set(p.type, { duration: e.target.value })} />
          </label>
          <label className={label}>What’s included
            <textarea className={field} rows={2} placeholder="HD makeup, hair styling, draping" value={p.included} onChange={(e) => set(p.type, { included: e.target.value })} />
          </label>
        </div>
      ))}
    </>
  );
};

export default PackagesStep;
