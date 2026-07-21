import { api } from '@/lib/api';
import type { Label } from '@/types';

export interface CreateLabelPayload {
  name: string;
  color: string;
}

export type UpdateLabelPayload = Partial<CreateLabelPayload>;

export async function listLabelsForBoard(boardId: string): Promise<Label[]> {
  const { data } = await api.get<Label[]>(`/boards/${boardId}/labels`);
  return data;
}

export async function createLabel(boardId: string, payload: CreateLabelPayload): Promise<Label> {
  const { data } = await api.post<Label>(`/boards/${boardId}/labels`, payload);
  return data;
}

export async function updateLabel(id: string, payload: UpdateLabelPayload): Promise<Label> {
  const { data } = await api.patch<Label>(`/labels/${id}`, payload);
  return data;
}

export async function deleteLabel(id: string): Promise<void> {
  await api.delete(`/labels/${id}`);
}
