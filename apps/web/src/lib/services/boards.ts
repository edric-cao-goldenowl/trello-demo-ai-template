import { api } from '@/lib/api';
import type { AssignableBoardRole, Board, BoardDetail, BoardMember } from '@/types';

export interface CreateBoardPayload {
  name: string;
  description?: string;
}

export type UpdateBoardPayload = Partial<CreateBoardPayload>;

export async function listBoards(workspaceId: string): Promise<Board[]> {
  const { data } = await api.get<Board[]>(`/workspaces/${workspaceId}/boards`);
  return data;
}

export async function createBoard(
  workspaceId: string,
  payload: CreateBoardPayload,
): Promise<Board> {
  const { data } = await api.post<Board>(`/workspaces/${workspaceId}/boards`, payload);
  return data;
}

export async function getBoard(id: string): Promise<BoardDetail> {
  const { data } = await api.get<BoardDetail>(`/boards/${id}`);
  return data;
}

export async function updateBoard(id: string, payload: UpdateBoardPayload): Promise<Board> {
  const { data } = await api.patch<Board>(`/boards/${id}`, payload);
  return data;
}

export async function deleteBoard(id: string): Promise<void> {
  await api.delete(`/boards/${id}`);
}

export async function listBoardMembers(boardId: string): Promise<BoardMember[]> {
  const { data } = await api.get<BoardMember[]>(`/boards/${boardId}/members`);
  return data;
}

export async function updateBoardMemberRole(
  boardId: string,
  userId: string,
  role: AssignableBoardRole,
): Promise<BoardMember> {
  const { data } = await api.patch<BoardMember>(`/boards/${boardId}/members/${userId}`, { role });
  return data;
}

export async function removeBoardMember(boardId: string, userId: string): Promise<void> {
  await api.delete(`/boards/${boardId}/members/${userId}`);
}
