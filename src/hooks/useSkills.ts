import { useMutation, useQuery } from '@tanstack/react-query';

import { SkillPayload, userService } from '@/services/userService';

export const useCreateSkill = () => {
  return useMutation({
    mutationFn: (payload: SkillPayload) => userService.createSkill(payload),
  });
};

export const useGetSkillsByArtistId = (artistId?: string) => {
  return useQuery({
    queryKey: ['skills', artistId],
    queryFn: () => {
      if (!artistId) return [];
      return userService.getSkillsByArtistId(artistId);
    },
    enabled: Boolean(artistId),
  });
};

export const useDeleteSkill = () => {
  return useMutation({
    mutationFn: (skillId: string) => userService.deleteSkill(skillId),
  });
};
