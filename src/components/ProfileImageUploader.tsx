import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Avatar, btnAlt } from "@/components/client/ui";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/context/AuthContext";
import { IMAGE_ACCEPT, imageError, shrinkImage } from "@/lib/images";
import { apiErrorMessage, cn } from "@/lib/utils";
import { userService } from "@/services/userService";

/** The signed-in user's own picture: a logo for artists, a photo for clients. Saves as soon as a file is picked. */
const ProfileImageUploader = ({ className }: { className?: string }) => {
  const qc = useQueryClient();
  const { user, refreshUserInfo } = useAuth();
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const noun = user?.role === "artist" ? "logo" : "photo";
  const image = user?.profileImage;

  const run = async (save: () => Promise<unknown>, done: string, failed: string) => {
    setBusy(true);
    try {
      await save();
      await refreshUserInfo();
      // the same picture is part of these cached answers
      for (const key of ["my-profile", "artists", "artist"]) qc.invalidateQueries({ queryKey: [key] });
      toast.success(done);
    } catch (e) {
      toast.error(apiErrorMessage(e, failed));
    } finally {
      setBusy(false);
    }
  };

  const pick = (el: HTMLInputElement) => {
    const file = el.files?.[0];
    el.value = ""; // so the same file can be picked again
    if (!file) return;
    const problem = imageError(file);
    if (problem) return void toast.error(problem);
    run(async () => userService.uploadPhoto(await shrinkImage(file)), `Your ${noun} is updated`, `Could not upload your ${noun}`);
  };

  return (
    <div className={cn("flex items-center gap-4", className)}>
      <button type="button" onClick={() => input.current?.click()} disabled={busy} aria-label={`${image ? "Change" : "Upload"} ${noun}`} className="relative shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Avatar name={user?.name ?? ""} image={image} className={cn("h-20 w-20 rounded-full border border-border text-2xl", busy && "opacity-50")} />
        <span className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
        </span>
      </button>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className={`${btnAlt} !py-1.5 text-sm`}>
            {busy ? "Saving..." : `${image ? "Change" : "Upload"} ${noun}`}
          </button>
          {image && !busy && (
            <button type="button" onClick={() => run(userService.removePhoto, `Your ${noun} is removed`, `Could not remove your ${noun}`)} className="text-sm font-medium text-muted-foreground hover:text-destructive hover:underline">Remove</button>
          )}
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">JPG, PNG or WEBP, up to 5 MB. Square images look best.</p>
      </div>
      <input ref={input} type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={(e) => pick(e.target)} />
    </div>
  );
};

export default ProfileImageUploader;
