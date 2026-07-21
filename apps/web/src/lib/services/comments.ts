import { api } from '@/lib/api';
import type { Comment } from '@/types';

export async function listCommentsForCard(cardId: string): Promise<Comment[]> {
  const { data } = await api.get<Comment[]>(`/cards/${cardId}/comments`);
  return data;
}

export async function createComment(cardId: string, body: string): Promise<Comment> {
  const { data } = await api.post<Comment>(`/cards/${cardId}/comments`, { body });
  return data;
}

export async function updateComment(id: string, body: string): Promise<Comment> {
  const { data } = await api.patch<Comment>(`/comments/${id}`, { body });
  return data;
}

export async function deleteComment(id: string): Promise<void> {
  await api.delete(`/comments/${id}`);
}
