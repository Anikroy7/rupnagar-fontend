import { useMutation, useQuery } from '@tanstack/react-query';

import { skillService, type SkillPayload } from '@/services/skillService';

export const useCreateSkill = () => {
  return useMutation({
    mutationFn: (payload: SkillPayload) => skillService.createSkill(payload),
  });
};

export const useGetSkillsByArtistId = (artistId?: string) => {
  return useQuery({
    queryKey: ['skills', artistId],
    queryFn: () => {
      if (!artistId) return [];
      return skillService.getSkillsByArtistId(artistId);
    },
    enabled: Boolean(artistId),
  });
};

export const useDeleteSkill = () => {
  return useMutation({
    mutationFn: (skillId: string) => skillService.deleteSkill(skillId),
  });
};
