import { api } from '@/lib/api';
import type { List } from '@/types';

export interface CreateListPayload {
  name: string;
}

export interface UpdateListPayload {
  name?: string;
  position?: number;
}

export async function listListsForBoard(boardId: string): Promise<List[]> {
  const { data } = await api.get<List[]>(`/boards/${boardId}/lists`);
  return data;
}

export async function createList(boardId: string, payload: CreateListPayload): Promise<List> {
  const { data } = await api.post<List>(`/boards/${boardId}/lists`, payload);
  return data;
}

export async function updateList(id: string, payload: UpdateListPayload): Promise<List> {
  const { data } = await api.patch<List>(`/lists/${id}`, payload);
  return data;
}

export async function deleteList(id: string): Promise<void> {
  await api.delete(`/lists/${id}`);
}
