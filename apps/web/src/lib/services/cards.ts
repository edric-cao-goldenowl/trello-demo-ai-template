import { api } from '@/lib/api';
import type { Card } from '@/types';

export interface CreateCardPayload {
  title: string;
  description?: string;
  dueDate?: string;
  coverColor?: string;
}

export interface UpdateCardPayload {
  title?: string;
  description?: string | null;
  dueDate?: string | null;
  coverColor?: string | null;
  listId?: string;
  position?: number;
}

export async function listCardsForList(listId: string): Promise<Card[]> {
  const { data } = await api.get<Card[]>(`/lists/${listId}/cards`);
  return data;
}

export async function createCard(listId: string, payload: CreateCardPayload): Promise<Card> {
  const { data } = await api.post<Card>(`/lists/${listId}/cards`, payload);
  return data;
}

export async function getCard(id: string): Promise<Card> {
  const { data } = await api.get<Card>(`/cards/${id}`);
  return data;
}

export async function updateCard(id: string, payload: UpdateCardPayload): Promise<Card> {
  const { data } = await api.patch<Card>(`/cards/${id}`, payload);
  return data;
}

export async function deleteCard(id: string): Promise<void> {
  await api.delete(`/cards/${id}`);
}

export async function attachCardLabel(cardId: string, labelId: string): Promise<Card> {
  const { data } = await api.post<Card>(`/cards/${cardId}/labels/${labelId}`);
  return data;
}

export async function detachCardLabel(cardId: string, labelId: string): Promise<Card> {
  const { data } = await api.delete<Card>(`/cards/${cardId}/labels/${labelId}`);
  return data;
}

export async function attachCardAssignee(cardId: string, userId: string): Promise<Card> {
  const { data } = await api.post<Card>(`/cards/${cardId}/assignees/${userId}`);
  return data;
}

export async function detachCardAssignee(cardId: string, userId: string): Promise<Card> {
  const { data } = await api.delete<Card>(`/cards/${cardId}/assignees/${userId}`);
  return data;
}
