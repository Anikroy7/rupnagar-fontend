import { formatTimeRange } from "@/lib/utils";
import { QUICK_BRANDS, WORK_PLACE_LABEL, type AvailabilitySettings, type WorkPlace } from "@/services/artistProfileService";
import { SLOT_KEYS, SLOT_LABEL } from "@/services/types";
import { box, chip, field, label } from "./OnboardingShell";
import { sameText, splitList, type AvailabilityDraft, type StepProps } from "./drafts";

const toggled = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

const AvailabilityStep = ({ value, onChange, times }: StepProps<AvailabilityDraft> & { times: AvailabilitySettings["slots"] }) => {
  const set = (patch: Partial<AvailabilityDraft>) => onChange({ ...value, ...patch });
  const brands = splitList(value.brands);

  return (
    <>
      <div className={box}>
        <p className="mb-2 font-bold text-foreground">Time slots you usually work</p>
        <div className="grid grid-cols-3 gap-2">
          {SLOT_KEYS.map((k) => {
            const on = value.slots.includes(k);
            return (
              <button key={k} type="button" aria-pressed={on} onClick={() => set({ slots: toggled(value.slots, k) })} className={`${chip(on)} rounded-2xl !px-1 py-3`}>
                {SLOT_LABEL[k]}
                <small className="block font-normal">{formatTimeRange(times[k].start, times[k].end)}</small>
              </button>
            );
          })}
        </div>
      </div>
      <div className={box}>
        <p className="mb-2 font-bold text-foreground">Where you work</p>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(WORK_PLACE_LABEL) as WorkPlace[]).map((p) => {
            const on = value.places.includes(p);
            return <button key={p} type="button" aria-pressed={on} onClick={() => set({ places: toggled(value.places, p) })} className={`${chip(on)} rounded-2xl py-3`}>{WORK_PLACE_LABEL[p]}</button>;
          })}
        </div>
      </div>
      <div className={`${box} space-y-4`}>
        <label className={label}>Travel fee (৳)
          <input className={field} inputMode="numeric" maxLength={6} placeholder="e.g. 500" value={value.fee} onChange={(e) => set({ fee: e.target.value.replace(/\D/g, "") })} />
          <small className="mt-1 block font-normal">Enter 0 if travel is free.</small>
        </label>
        <div>
          <label className={label}>Makeup brands you use
            <input className={field} placeholder="Add brands, separated by commas" value={value.brands} onChange={(e) => set({ brands: e.target.value })} />
          </label>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {QUICK_BRANDS.filter((q) => !brands.some((b) => sameText(b, q))).map((q) => (
              <button key={q} type="button" onClick={() => set({ brands: [...brands, q].join(", ") })} className="rounded-full border border-border bg-white/90 px-3 py-1 text-sm font-semibold text-foreground hover:border-primary">+ {q}</button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default AvailabilityStep;
