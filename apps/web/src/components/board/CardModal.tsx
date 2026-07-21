import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { CalendarDays, Check, Palette, Plus, Tag, Trash2, Users } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useCard, useUpdateCard, useAttachCardLabel, useDetachCardLabel, useAttachCardAssignee, useDetachCardAssignee } from '@/hooks/useCards';
import { useLabels, useCreateLabel } from '@/hooks/useLabels';
import { useBoardMembers } from '@/hooks/useBoards';
import {
  useChecklists,
  useCreateChecklist,
  useDeleteChecklist,
  useCreateChecklistItem,
  useUpdateChecklistItem,
  useDeleteChecklistItem,
} from '@/hooks/useChecklists';
import { useComments, useCreateComment, useUpdateComment, useDeleteComment } from '@/hooks/useComments';
import { useAuthStore } from '@/store/auth.store';
import { cn, formatDate, initials } from '@/lib/utils';

const COVER_COLORS = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899'];

interface CardModalProps {
  boardId: string;
  cardId: string;
  canWrite: boolean;
  onClose: () => void;
}

export function CardModal({ boardId, cardId, canWrite, onClose }: CardModalProps): ReactNode {
  const { data: card } = useCard(cardId);
  const { data: labels } = useLabels(boardId);
  const { data: members } = useBoardMembers(boardId);
  const { data: checklists } = useChecklists(cardId);
  const { data: comments } = useComments(cardId);
  const currentUserId = useAuthStore((state) => state.user?.id);

  const updateCard = useUpdateCard(boardId);
  const attachLabel = useAttachCardLabel(cardId);
  const detachLabel = useDetachCardLabel(cardId);
  const attachAssignee = useAttachCardAssignee(cardId);
  const detachAssignee = useDetachCardAssignee(cardId);
  const createLabel = useCreateLabel(boardId);

  const createChecklist = useCreateChecklist(cardId);
  const deleteChecklist = useDeleteChecklist(cardId);
  const createChecklistItem = useCreateChecklistItem(cardId);
  const updateChecklistItem = useUpdateChecklistItem(cardId);
  const deleteChecklistItem = useDeleteChecklistItem(cardId);

  const createComment = useCreateComment(cardId);
  const updateComment = useUpdateComment(cardId);
  const deleteComment = useDeleteComment(cardId);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [showLabelPicker, setShowLabelPicker] = useState(false);
  const [showAssigneePicker, setShowAssigneePicker] = useState(false);
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [newChecklistTitle, setNewChecklistTitle] = useState('');
  const [newItemTitleByChecklist, setNewItemTitleByChecklist] = useState<Record<string, string>>({});
  const [newComment, setNewComment] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentBody, setEditingCommentBody] = useState('');
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState('#3B82F6');

  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setDescription(card.description ?? '');
      setDueDate(card.dueDate ? card.dueDate.slice(0, 10) : '');
    }
  }, [card]);

  if (!card) {
    return (
      <Dialog open onClose={onClose} className="max-w-2xl">
        <p className="text-sm text-muted-foreground">Loading card…</p>
      </Dialog>
    );
  }

  function saveTitle(): void {
    const trimmed = title.trim();
    if (trimmed && trimmed !== card?.title) {
      updateCard.mutate({ id: cardId, payload: { title: trimmed } });
    } else {
      setTitle(card?.title ?? '');
    }
  }

  function saveDescription(): void {
    if (description !== (card?.description ?? '')) {
      updateCard.mutate({ id: cardId, payload: { description: description || null } });
    }
  }

  function saveDueDate(value: string): void {
    setDueDate(value);
    updateCard.mutate({
      id: cardId,
      payload: { dueDate: value ? new Date(value).toISOString() : null },
    });
  }

  function setCoverColor(color: string | null): void {
    updateCard.mutate({ id: cardId, payload: { coverColor: color } });
    setShowCoverPicker(false);
  }

  const attachedLabelIds = new Set(card.cardLabels.map((l) => l.labelId));
  const assignedUserIds = new Set(card.assignees.map((a) => a.userId));

  function toggleLabel(labelId: string): void {
    if (attachedLabelIds.has(labelId)) {
      detachLabel.mutate(labelId);
    } else {
      attachLabel.mutate(labelId);
    }
  }

  function toggleAssignee(userId: string): void {
    if (assignedUserIds.has(userId)) {
      detachAssignee.mutate(userId);
    } else {
      attachAssignee.mutate(userId);
    }
  }

  function handleCreateLabel(): void {
    const trimmed = newLabelName.trim();
    if (!trimmed) return;
    createLabel.mutate({ name: trimmed, color: newLabelColor });
    setNewLabelName('');
  }

  function handleAddChecklist(): void {
    const trimmed = newChecklistTitle.trim();
    if (!trimmed) return;
    createChecklist.mutate(trimmed);
    setNewChecklistTitle('');
  }

  function handleAddItem(checklistId: string): void {
    const trimmed = (newItemTitleByChecklist[checklistId] ?? '').trim();
    if (!trimmed) return;
    createChecklistItem.mutate({ checklistId, title: trimmed });
    setNewItemTitleByChecklist((prev) => ({ ...prev, [checklistId]: '' }));
  }

  function handleAddComment(): void {
    const trimmed = newComment.trim();
    if (!trimmed) return;
    createComment.mutate(trimmed);
    setNewComment('');
  }

  function startEditComment(id: string, body: string): void {
    setEditingCommentId(id);
    setEditingCommentBody(body);
  }

  function saveEditComment(): void {
    if (!editingCommentId) return;
    const trimmed = editingCommentBody.trim();
    if (trimmed) {
      updateComment.mutate({ id: editingCommentId, body: trimmed });
    }
    setEditingCommentId(null);
    setEditingCommentBody('');
  }

  return (
    <Dialog open onClose={onClose} className="max-w-2xl">
      {card.coverColor ? (
        <div
          className="-mx-6 -mt-6 mb-4 h-16 rounded-t-lg"
          style={{ backgroundColor: card.coverColor }}
        />
      ) : null}

      <div className="space-y-6">
        <div>
          {canWrite ? (
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={(e) => e.key === 'Enter' && saveTitle()}
              className="text-lg font-semibold"
            />
          ) : (
            <h2 className="text-lg font-semibold">{card.title}</h2>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Button variant="outline" size="sm" onClick={() => setShowLabelPicker((v) => !v)}>
              <Tag className="h-3.5 w-3.5" />
              Labels
            </Button>
            {showLabelPicker ? (
              <div className="absolute left-0 top-9 z-10 w-56 rounded-md border border-border bg-background p-2 shadow-md">
                <div className="mb-2 space-y-1">
                  {(labels ?? []).map((label) => (
                    <button
                      key={label.id}
                      type="button"
                      disabled={!canWrite}
                      onClick={() => toggleLabel(label.id)}
                      className="flex w-full items-center gap-2 rounded-sm px-2 py-1 text-left text-sm hover:bg-accent disabled:cursor-not-allowed"
                    >
                      <span
                        className="h-4 w-4 flex-none rounded"
                        style={{ backgroundColor: label.color }}
                      />
                      <span className="flex-1 truncate">{label.name}</span>
                      {attachedLabelIds.has(label.id) ? <Check className="h-3.5 w-3.5" /> : null}
                    </button>
                  ))}
                  {(labels ?? []).length === 0 ? (
                    <p className="px-2 py-1 text-xs text-muted-foreground">No labels yet</p>
                  ) : null}
                </div>
                {canWrite ? (
                  <div className="flex items-center gap-1 border-t border-border pt-2">
                    <input
                      type="color"
                      value={newLabelColor}
                      onChange={(e) => setNewLabelColor(e.target.value)}
                      className="h-7 w-7 shrink-0 cursor-pointer rounded border border-input"
                    />
                    <Input
                      placeholder="New label"
                      value={newLabelName}
                      onChange={(e) => setNewLabelName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCreateLabel()}
                      className="h-7 text-xs"
                    />
                    <Button size="icon" className="h-7 w-7" onClick={handleCreateLabel}>
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="relative">
            <Button variant="outline" size="sm" onClick={() => setShowAssigneePicker((v) => !v)}>
              <Users className="h-3.5 w-3.5" />
              Assignees
            </Button>
            {showAssigneePicker ? (
              <div className="absolute left-0 top-9 z-10 w-56 rounded-md border border-border bg-background p-2 shadow-md">
                {(members ?? []).map((member) => (
                  <button
                    key={member.userId}
                    type="button"
                    disabled={!canWrite}
                    onClick={() => toggleAssignee(member.userId)}
                    className="flex w-full items-center gap-2 rounded-sm px-2 py-1 text-left text-sm hover:bg-accent disabled:cursor-not-allowed"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground">
                      {initials(member.user.name)}
                    </span>
                    <span className="flex-1 truncate">{member.user.name}</span>
                    {assignedUserIds.has(member.userId) ? <Check className="h-3.5 w-3.5" /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {canWrite ? (
            <div className="relative">
              <Button variant="outline" size="sm" onClick={() => setShowCoverPicker((v) => !v)}>
                <Palette className="h-3.5 w-3.5" />
                Cover
              </Button>
              {showCoverPicker ? (
                <div className="absolute left-0 top-9 z-10 flex flex-wrap gap-1.5 rounded-md border border-border bg-background p-2 shadow-md">
                  {COVER_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCoverColor(color)}
                      className="h-6 w-6 rounded"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() => setCoverColor(null)}
                    className="flex h-6 w-6 items-center justify-center rounded border border-input text-xs"
                  >
                    ×
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            {canWrite ? (
              <input
                type="date"
                value={dueDate}
                onChange={(e) => saveDueDate(e.target.value)}
                className="rounded-md border border-input bg-background px-1.5 py-1 text-xs"
              />
            ) : dueDate ? (
              <span>{formatDate(dueDate)}</span>
            ) : (
              <span>No due date</span>
            )}
          </div>
        </div>

        {(card.cardLabels.length > 0 || card.assignees.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {card.cardLabels.map((link) => (
              <span
                key={link.labelId}
                className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
                style={{ backgroundColor: link.label.color }}
              >
                {link.label.name}
              </span>
            ))}
          </div>
        )}

        <div>
          <Label className="mb-1.5 block">Description</Label>
          {canWrite ? (
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={saveDescription}
              placeholder="Add a more detailed description…"
              rows={4}
            />
          ) : (
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {card.description || 'No description'}
            </p>
          )}
        </div>

        <div>
          <Label className="mb-2 block">Checklists</Label>
          <div className="space-y-4">
            {(checklists ?? []).map((checklist) => {
              const doneCount = checklist.items.filter((item) => item.isDone).length;
              return (
                <div key={checklist.id} className="rounded-md border border-border p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {checklist.title}{' '}
                      <span className="text-xs text-muted-foreground">
                        ({doneCount}/{checklist.items.length})
                      </span>
                    </span>
                    {canWrite ? (
                      <button
                        type="button"
                        onClick={() => deleteChecklist.mutate(checklist.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                  <div className="space-y-1.5">
                    {checklist.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={item.isDone}
                          disabled={!canWrite}
                          onChange={(e) =>
                            updateChecklistItem.mutate({
                              id: item.id,
                              payload: { isDone: e.target.checked },
                            })
                          }
                        />
                        <span
                          className={cn(
                            'flex-1 text-sm',
                            item.isDone && 'text-muted-foreground line-through',
                          )}
                        >
                          {item.title}
                        </span>
                        {canWrite ? (
                          <button
                            type="button"
                            onClick={() => deleteChecklistItem.mutate(item.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  {canWrite ? (
                    <div className="mt-2 flex gap-2">
                      <Input
                        placeholder="Add item"
                        value={newItemTitleByChecklist[checklist.id] ?? ''}
                        onChange={(e) =>
                          setNewItemTitleByChecklist((prev) => ({
                            ...prev,
                            [checklist.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => e.key === 'Enter' && handleAddItem(checklist.id)}
                        className="h-8 text-xs"
                      />
                      <Button size="sm" onClick={() => handleAddItem(checklist.id)}>
                        Add
                      </Button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          {canWrite ? (
            <div className="mt-3 flex gap-2">
              <Input
                placeholder="New checklist name"
                value={newChecklistTitle}
                onChange={(e) => setNewChecklistTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddChecklist()}
                className="h-8 text-xs"
              />
              <Button size="sm" onClick={handleAddChecklist}>
                <Plus className="h-3.5 w-3.5" />
                Add checklist
              </Button>
            </div>
          ) : null}
        </div>

        <div>
          <Label className="mb-2 block">Comments</Label>
          <div className="space-y-3">
            {(comments ?? []).map((comment) => (
              <div key={comment.id} className="rounded-md border border-border p-2.5">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-medium">{comment.author.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(comment.createdAt)}
                  </span>
                </div>
                {editingCommentId === comment.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editingCommentBody}
                      onChange={(e) => setEditingCommentBody(e.target.value)}
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={saveEditComment}>
                        Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingCommentId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="whitespace-pre-wrap text-sm">{comment.body}</p>
                    {comment.authorId === currentUserId ? (
                      <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
                        <button
                          type="button"
                          onClick={() => startEditComment(comment.id, comment.body)}
                          className="hover:text-foreground"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteComment.mutate(comment.id)}
                          className="hover:text-destructive"
                        >
                          Delete
                        </button>
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            ))}
            {(comments ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">No comments yet</p>
            ) : null}
          </div>
          {canWrite ? (
            <div className="mt-3 space-y-2">
              <Textarea
                placeholder="Write a comment…"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={2}
              />
              <Button size="sm" onClick={handleAddComment} disabled={!newComment.trim()}>
                Comment
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </Dialog>
  );
}
