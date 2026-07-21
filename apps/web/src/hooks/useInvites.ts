import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as invitesApi from '@/lib/services/invites';

export function useInvites(boardId: string | undefined) {
  return useQuery({
    queryKey: ['boards', boardId, 'invites'],
    queryFn: () => invitesApi.listInvites(boardId as string),
    enabled: Boolean(boardId),
  });
}

export function useCreateInvite(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: invitesApi.CreateInvitePayload) =>
      invitesApi.createInvite(boardId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId, 'invites'] });
    },
  });
}

export function useRevokeInvite(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) => invitesApi.revokeInvite(boardId, inviteId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId, 'invites'] });
    },
  });
}
