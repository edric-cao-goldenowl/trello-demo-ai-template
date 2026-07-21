import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as cardsApi from '@/lib/services/cards';

export function useCreateCard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ listId, payload }: { listId: string; payload: cardsApi.CreateCardPayload }) =>
      cardsApi.createCard(listId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId] });
    },
  });
}

export function useCard(cardId: string | undefined) {
  return useQuery({
    queryKey: ['cards', cardId],
    queryFn: () => cardsApi.getCard(cardId as string),
    enabled: Boolean(cardId),
  });
}

export function useUpdateCard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: cardsApi.UpdateCardPayload }) =>
      cardsApi.updateCard(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId] });
      void queryClient.invalidateQueries({ queryKey: ['cards', variables.id] });
    },
  });
}

export function useDeleteCard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cardsApi.deleteCard(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId] });
    },
  });
}

export function useAttachCardLabel(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (labelId: string) => cardsApi.attachCardLabel(cardId, labelId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId] });
      void queryClient.invalidateQueries({ queryKey: ['boards'] });
    },
  });
}

export function useDetachCardLabel(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (labelId: string) => cardsApi.detachCardLabel(cardId, labelId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId] });
      void queryClient.invalidateQueries({ queryKey: ['boards'] });
    },
  });
}

export function useAttachCardAssignee(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => cardsApi.attachCardAssignee(cardId, userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId] });
      void queryClient.invalidateQueries({ queryKey: ['boards'] });
    },
  });
}

export function useDetachCardAssignee(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => cardsApi.detachCardAssignee(cardId, userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId] });
      void queryClient.invalidateQueries({ queryKey: ['boards'] });
    },
  });
}
