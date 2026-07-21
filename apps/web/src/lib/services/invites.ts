import { api } from '@/lib/api';
import type { AssignableBoardRole, BoardInvite, BoardMember } from '@/types';

export interface CreateInvitePayload {
  email: string;
  role: AssignableBoardRole;
}

export async function listInvites(boardId: string): Promise<BoardInvite[]> {
  const { data } = await api.get<BoardInvite[]>(`/boards/${boardId}/invites`);
  return data;
}

export async function createInvite(
  boardId: string,
  payload: CreateInvitePayload,
): Promise<BoardInvite> {
  const { data } = await api.post<BoardInvite>(`/boards/${boardId}/invites`, payload);
  return data;
}

export async function revokeInvite(boardId: string, inviteId: string): Promise<void> {
  await api.delete(`/boards/${boardId}/invites/${inviteId}`);
}

export async function acceptInvite(token: string): Promise<BoardMember> {
  const { data } = await api.post<BoardMember>(`/invites/${token}/accept`);
  return data;
}
