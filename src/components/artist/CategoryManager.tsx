import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/sonner";
import { useMasterCategories, useMyProfile } from "@/hooks/useRooplipi";
import { catalogService } from "@/services/catalogService";
import { apiErrorMessage } from "@/lib/utils";

const MAX = 12;

const CategoryManager = () => {
  const qc = useQueryClient();
  const { data: master = [] } = useMasterCategories();
  const { data: profile } = useMyProfile();
  const mine = profile?.categories ?? [];
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);

  const has = (name: string) => mine.find((c) => c.name.toLowerCase() === name.toLowerCase());
  const refresh = () => qc.invalidateQueries({ queryKey: ["my-profile"] });

  const add = async (name: string) => {
    const n = name.trim();
    if (!n || busy) return;
    if (has(n)) return toast.info("Already added");
    if (mine.length >= MAX) return toast.error(`You can add up to ${MAX} categories`);
    setBusy(true);
    try {
      await catalogService.addMyCategory(n);
      await refresh();
      setCustom("");
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not add category"));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await catalogService.removeMyCategory(id);
      await refresh();
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not remove category"));
    } finally {
      setBusy(false);
    }
  };

  const toggle = (name: string) => {
    const existing = has(name);
    return existing ? remove(existing._id) : add(name);
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <h3 className="text-lg font-bold text-foreground mb-1">Category</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Pick the categories you work in, or add your own ({mine.length}/{MAX})
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {master.map((c) => {
          const on = !!has(c.name);
          return (
            <button
              key={c._id}
              type="button"
              disabled={busy}
              onClick={() => toggle(c.name)}
              className={`text-xs px-3 py-1.5 rounded-full transition-all ${
                on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-primary/10"
              }`}
            >
              {on && <Check className="h-3 w-3 inline mr-1" />}
              {c.name}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        <input
          placeholder="Add your own category..."
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add(custom)}
          maxLength={40}
          className="flex-1 px-4 py-2 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
        />
        <button
          type="button"
          onClick={() => add(custom)}
          disabled={!custom.trim() || busy || mine.length >= MAX}
          className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50"
          aria-label="Add category"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mt-4">
        {mine.map((c) => (
          <span key={c._id} className="flex items-center gap-1 text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full">
            {c.name}
            <button type="button" onClick={() => remove(c._id)} aria-label={`Remove ${c.name}`}>
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        {mine.length === 0 && <p className="text-sm text-muted-foreground">No categories yet. Add at least one.</p>}
      </div>
    </div>
  );
};

export default CategoryManager;
