import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as boardsApi from '@/lib/services/boards';
import type { AssignableBoardRole } from '@/types';
import { useAuthStore } from '@/store/auth.store';

export function useBoards(workspaceId: string | undefined) {
  return useQuery({
    queryKey: ['workspaces', workspaceId, 'boards'],
    queryFn: () => boardsApi.listBoards(workspaceId as string),
    enabled: Boolean(workspaceId),
  });
}

export function useCreateBoard(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: boardsApi.CreateBoardPayload) =>
      boardsApi.createBoard(workspaceId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'boards'] });
    },
  });
}

export function useBoard(boardId: string | undefined) {
  return useQuery({
    queryKey: ['boards', boardId],
    queryFn: () => boardsApi.getBoard(boardId as string),
    enabled: Boolean(boardId),
  });
}

export function useUpdateBoard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: boardsApi.UpdateBoardPayload) =>
      boardsApi.updateBoard(boardId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId] });
    },
  });
}

export function useBoardMembers(boardId: string | undefined) {
  return useQuery({
    queryKey: ['boards', boardId, 'members'],
    queryFn: () => boardsApi.listBoardMembers(boardId as string),
    enabled: Boolean(boardId),
  });
}

export function useCurrentBoardRole(boardId: string | undefined) {
  const currentUserId = useAuthStore((state) => state.user?.id);
  const { data: members } = useBoardMembers(boardId);
  const member = members?.find((m) => m.userId === currentUserId);
  return member?.role ?? null;
}

export function useUpdateBoardMemberRole(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: AssignableBoardRole }) =>
      boardsApi.updateBoardMemberRole(boardId, userId, role),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId, 'members'] });
    },
  });
}

export function useRemoveBoardMember(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => boardsApi.removeBoardMember(boardId, userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['boards', boardId, 'members'] });
    },
  });
}
