import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { catalogService, type ArtistFilters } from "@/services/catalogService";
import { artistProfileService, type ProfilePatch } from "@/services/artistProfileService";
import { bookingService, type BookingAction } from "@/services/bookingService";
import { adminService } from "@/services/adminService";

export const useMasterCategories = (all = false) =>
  useQuery({ queryKey: ["categories", all], queryFn: () => catalogService.getCategories(all) });

export const useMyProfile = (enabled = true) =>
  useQuery({ queryKey: ["my-profile"], queryFn: artistProfileService.getMine, enabled });

export const useMyAvailability = () =>
  useQuery({ queryKey: ["availability", "me"], queryFn: artistProfileService.getMyAvailability });

export const useBrowseArtists = (filters: ArtistFilters) =>
  useQuery({
    queryKey: ["artists", filters],
    queryFn: () => catalogService.browseArtists(filters),
    placeholderData: (prev) => prev,
  });

export const useFeaturedArtists = (limit = 5) =>
  useQuery({ queryKey: ["artists", "featured", limit], queryFn: () => catalogService.getFeaturedArtists(limit), staleTime: 60_000 });

export const useArtist = (id?: string) =>
  useQuery({ queryKey: ["artist", id], queryFn: () => catalogService.getArtist(id!), enabled: !!id });

export const useMonthAvailability = (artistId: string | undefined, month: string) =>
  useQuery({
    queryKey: ["availability", artistId, month],
    queryFn: () => artistProfileService.getMonth(artistId!, month),
    enabled: !!artistId,
  });

export const useMyBookings = (enabled = true) =>
  useQuery({ queryKey: ["bookings", "mine"], queryFn: bookingService.mine, enabled });
export const useArtistBookings = () => useQuery({ queryKey: ["bookings", "artist"], queryFn: bookingService.forArtist });

export const useAdminStats = () => useQuery({ queryKey: ["admin-stats"], queryFn: adminService.stats });
export const useAdminUsers = (params: { page?: number; search?: string; role?: string }) =>
  useQuery({ queryKey: ["admin-users", params], queryFn: () => adminService.users(params), placeholderData: (p) => p });
export const useAdminBookings = (params: { page?: number; status?: string }) =>
  useQuery({ queryKey: ["admin-bookings", params], queryFn: () => bookingService.all(params), placeholderData: (p) => p });

export const useCreateBooking = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: bookingService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["availability"] });
    },
  });
};

export const useSaveProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: ProfilePatch) => artistProfileService.saveProfile(patch),
    onSuccess: (data) => qc.setQueryData(["my-profile"], data),
  });
};

export const useChangeBookingStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: BookingAction }) => bookingService.changeStatus(id, action),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["availability"] });
    },
  });
};

export const useSavedIds = (enabled: boolean) =>
  useQuery({ queryKey: ["saved", "ids"], queryFn: catalogService.getSavedIds, enabled });
export const useSavedArtists = () => useQuery({ queryKey: ["saved", "list"], queryFn: catalogService.getSaved });
export const useToggleSaved = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) =>
      saved ? catalogService.unsaveArtist(id) : catalogService.saveArtist(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["saved"] }),
  });
};
