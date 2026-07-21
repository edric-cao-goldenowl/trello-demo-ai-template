import { api } from '@/lib/api';
import type { ChecklistDetail, ChecklistItem } from '@/types';

export async function listChecklistsForCard(cardId: string): Promise<ChecklistDetail[]> {
  const { data } = await api.get<ChecklistDetail[]>(`/cards/${cardId}/checklists`);
  return data;
}

export async function createChecklist(cardId: string, title: string): Promise<ChecklistDetail> {
  const { data } = await api.post<ChecklistDetail>(`/cards/${cardId}/checklists`, { title });
  return data;
}

export async function updateChecklist(
  id: string,
  payload: { title?: string; position?: number },
): Promise<ChecklistDetail> {
  const { data } = await api.patch<ChecklistDetail>(`/checklists/${id}`, payload);
  return data;
}

export async function deleteChecklist(id: string): Promise<void> {
  await api.delete(`/checklists/${id}`);
}

export async function createChecklistItem(
  checklistId: string,
  title: string,
): Promise<ChecklistItem> {
  const { data } = await api.post<ChecklistItem>(`/checklists/${checklistId}/items`, { title });
  return data;
}

export async function updateChecklistItem(
  id: string,
  payload: { title?: string; isDone?: boolean; position?: number },
): Promise<ChecklistItem> {
  const { data } = await api.patch<ChecklistItem>(`/checklist-items/${id}`, payload);
  return data;
}

export async function deleteChecklistItem(id: string): Promise<void> {
  await api.delete(`/checklist-items/${id}`);
}
