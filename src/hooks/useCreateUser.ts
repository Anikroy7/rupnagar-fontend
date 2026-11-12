import { useMutation } from '@tanstack/react-query';

import {
  CreateUserPayload,
  userService,
} from '@/services/userService';

export const useCreateUser = () => {
  return useMutation({
    mutationFn: (payload: CreateUserPayload) => userService.createUser(payload),
  });
};
