import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as checklistsApi from '@/lib/services/checklists';

export function useChecklists(cardId: string | undefined) {
  return useQuery({
    queryKey: ['cards', cardId, 'checklists'],
    queryFn: () => checklistsApi.listChecklistsForCard(cardId as string),
    enabled: Boolean(cardId),
  });
}

export function useCreateChecklist(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (title: string) => checklistsApi.createChecklist(cardId, title),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId, 'checklists'] });
    },
  });
}

export function useDeleteChecklist(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => checklistsApi.deleteChecklist(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId, 'checklists'] });
    },
  });
}

export function useCreateChecklistItem(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ checklistId, title }: { checklistId: string; title: string }) =>
      checklistsApi.createChecklistItem(checklistId, title),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId, 'checklists'] });
    },
  });
}

export function useUpdateChecklistItem(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { title?: string; isDone?: boolean; position?: number };
    }) => checklistsApi.updateChecklistItem(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId, 'checklists'] });
    },
  });
}

export function useDeleteChecklistItem(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => checklistsApi.deleteChecklistItem(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards', cardId, 'checklists'] });
    },
  });
}
