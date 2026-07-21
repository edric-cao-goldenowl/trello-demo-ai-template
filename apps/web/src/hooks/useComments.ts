import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as commentsApi from '@/lib/services/comments';

export function useComments(cardId: string | undefined) {
  return useQuery({
    queryKey: ['cards', cardId, 'comments'],
    queryFn: () => commentsApi.listCommentsForCard(cardId as string),
    enabled: Boolean(cardId),
  });
}

export function useCreateComment(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => commentsApi.createComment(cardId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId, 'comments'] });
    },
  });
}

export function useUpdateComment(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) => commentsApi.updateComment(id, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId, 'comments'] });
    },
  });
}

export function useDeleteComment(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => commentsApi.deleteComment(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId, 'comments'] });
    },
  });
}
