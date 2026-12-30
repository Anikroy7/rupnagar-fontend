import { artistProfileService } from "@/services/artistProfileService";
import type { UserRole } from "@/services/userService";

/** Where a user lands after login (or when visiting a page their role can't use). */
export const resolveHome = async (role?: UserRole): Promise<string> => {
  if (role === "admin") return "/admin";
  if (role === "artist") {
    try {
      const profile = await artistProfileService.getMine();
      return profile.isSetupComplete ? "/artist-dashboard" : "/artist/setup";
    } catch {
      return "/artist/setup";
    }
  }
  return "/artists";
};
