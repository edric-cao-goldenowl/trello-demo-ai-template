import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as labelsApi from '@/lib/services/labels';

export function useLabels(boardId: string | undefined) {
  return useQuery({
    queryKey: ['boards', boardId, 'labels'],
    queryFn: () => labelsApi.listLabelsForBoard(boardId as string),
    enabled: Boolean(boardId),
  });
}

export function useCreateLabel(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: labelsApi.CreateLabelPayload) => labelsApi.createLabel(boardId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId, 'labels'] });
    },
  });
}

export function useUpdateLabel(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: labelsApi.UpdateLabelPayload }) =>
      labelsApi.updateLabel(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId, 'labels'] });
    },
  });
}

export function useDeleteLabel(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => labelsApi.deleteLabel(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId, 'labels'] });
    },
  });
}
