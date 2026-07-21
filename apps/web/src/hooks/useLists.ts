import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as listsApi from '@/lib/services/lists';

export function useCreateList(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: listsApi.CreateListPayload) => listsApi.createList(boardId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId] });
    },
  });
}

export function useUpdateList(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: listsApi.UpdateListPayload }) =>
      listsApi.updateList(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId] });
    },
  });
}

export function useDeleteList(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => listsApi.deleteList(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId] });
    },
  });
}
