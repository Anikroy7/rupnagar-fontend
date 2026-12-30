import { useRef, useState } from "react";
import { Image as ImageIcon, Loader2, Trash2, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/sonner";
import { useMyProfile } from "@/hooks/useRooplipi";
import { artistProfileService } from "@/services/artistProfileService";
import { IMAGE_ACCEPT, imageError } from "@/lib/images";
import { apiErrorMessage } from "@/lib/utils";

const PortfolioManager = () => {
  const qc = useQueryClient();
  const { data: profile } = useMyProfile();
  const portfolio = profile?.portfolio ?? [];
  const [picked, setPicked] = useState<{ file: File; url: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const onFiles = (list: FileList | null) => {
    if (!list) return;
    const ok: { file: File; url: string }[] = [];
    Array.from(list).forEach((f) => {
      const problem = imageError(f);
      if (problem) return void toast.error(problem);
      ok.push({ file: f, url: URL.createObjectURL(f) });
    });
    setPicked((p) => [...p, ...ok].slice(0, 10));
    if (input.current) input.current.value = "";
  };

  const drop = (i: number) => setPicked((p) => { URL.revokeObjectURL(p[i].url); return p.filter((_, x) => x !== i); });

  const upload = async () => {
    if (!picked.length) return;
    setUploading(true);
    try {
      await artistProfileService.uploadPortfolio(picked.map((p) => p.file));
      picked.forEach((p) => URL.revokeObjectURL(p.url));
      setPicked([]);
      await qc.invalidateQueries({ queryKey: ["my-profile"] });
      toast.success("Images uploaded");
    } catch (e) {
      toast.error(apiErrorMessage(e, "Upload failed"));
    } finally {
      setUploading(false);
    }
  };

  const remove = async (publicId: string) => {
    try {
      await artistProfileService.deletePortfolioImage(publicId);
      await qc.invalidateQueries({ queryKey: ["my-profile"] });
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not delete image"));
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <h3 className="text-lg font-bold text-foreground mb-1">Portfolio</h3>
      <p className="text-sm text-muted-foreground mb-4">Upload photos of your best work (up to 10 at a time)</p>

      {portfolio.length > 0 ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-5">
          {portfolio.map((img) => (
            <div key={img.publicId} className="relative group">
              <img src={img.url} alt="Portfolio work" loading="lazy" className="aspect-square object-cover rounded-lg w-full" />
              <button
                type="button"
                onClick={() => remove(img.publicId)}
                className="absolute top-1 right-1 bg-background/90 text-destructive rounded-full p-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                aria-label="Delete image"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground mb-5">No portfolio images yet.</p>
      )}

      <div className="border border-dashed border-border rounded-xl p-4 space-y-3">
        <label className="flex flex-col items-center justify-center gap-1 border-2 border-dashed border-border rounded-xl py-6 cursor-pointer hover:border-primary transition-colors">
          <ImageIcon className="h-6 w-6 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Choose images</span>
          <span className="text-xs text-muted-foreground">JPG, PNG or WEBP, up to 5 MB each</span>
          <input ref={input} type="file" accept={IMAGE_ACCEPT} multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
        </label>

        {picked.length > 0 && (
          <div className="grid grid-cols-4 gap-2">
            {picked.map((p, i) => (
              <div key={p.url} className="relative">
                <img src={p.url} alt="Selected upload" className="aspect-square object-cover rounded-lg w-full" />
                <button type="button" onClick={() => drop(i)} className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full p-0.5" aria-label="Remove">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={upload}
          disabled={!picked.length || uploading}
          className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {uploading ? <><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</> : `Upload ${picked.length || ""} image${picked.length === 1 ? "" : "s"}`}
        </button>
      </div>
    </div>
  );
};

export default PortfolioManager;
