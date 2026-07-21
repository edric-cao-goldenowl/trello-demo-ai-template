import type { ReactNode } from 'react';
import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, MoreVertical, Plus, X } from 'lucide-react';
import type { ListWithCards } from '@/types';
import { cn } from '@/lib/utils';
import { CardItem } from './CardItem';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ListColumnProps {
  list: ListWithCards;
  canWrite: boolean;
  onCardClick: (cardId: string) => void;
  onAddCard: (listId: string, title: string) => void;
  onRenameList: (listId: string, name: string) => void;
  onDeleteList: (listId: string) => void;
}

export function ListColumn({
  list,
  canWrite,
  onCardClick,
  onAddCard,
  onRenameList,
  onDeleteList,
}: ListColumnProps): ReactNode {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [cardTitle, setCardTitle] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [name, setName] = useState(list.name);
  const [menuOpen, setMenuOpen] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: list.id,
    data: { type: 'list' },
    disabled: !canWrite,
  });
  const { setNodeRef: setDroppableRef } = useDroppable({ id: list.id, data: { type: 'list' } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  function submitCard(): void {
    const trimmed = cardTitle.trim();
    if (trimmed) {
      onAddCard(list.id, trimmed);
    }
    setCardTitle('');
    setIsAddingCard(false);
  }

  function submitName(): void {
    const trimmed = name.trim();
    if (trimmed && trimmed !== list.name) {
      onRenameList(list.id, trimmed);
    } else {
      setName(list.name);
    }
    setIsEditingName(false);
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex max-h-full w-72 shrink-0 flex-col rounded-lg border border-border bg-muted/40',
        isDragging && 'opacity-50',
      )}
    >
      <div className="flex items-center gap-1 p-2">
        {canWrite ? (
          <span
            {...attributes}
            {...listeners}
            className="cursor-grab touch-none rounded p-0.5 text-muted-foreground hover:bg-accent"
          >
            <GripVertical className="h-4 w-4" />
          </span>
        ) : null}
        {isEditingName ? (
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={submitName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitName();
              if (e.key === 'Escape') {
                setName(list.name);
                setIsEditingName(false);
              }
            }}
            className="h-7 flex-1 text-sm font-medium"
          />
        ) : (
          <button
            type="button"
            disabled={!canWrite}
            onClick={() => setIsEditingName(true)}
            className="flex-1 truncate text-left text-sm font-medium"
          >
            {list.name}
          </button>
        )}
        <span className="rounded-full bg-background px-1.5 py-0.5 text-xs text-muted-foreground">
          {list.cards.length}
        </span>
        {canWrite ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="rounded p-1 text-muted-foreground hover:bg-accent"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {menuOpen ? (
              <div className="absolute right-0 top-8 z-10 w-32 rounded-md border border-border bg-background p-1 shadow-md">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeleteList(list.id);
                  }}
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm text-destructive hover:bg-accent"
                >
                  <X className="h-3.5 w-3.5" />
                  Delete list
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <SortableContext items={list.cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div
          ref={setDroppableRef}
          className="scrollbar-thin flex-1 space-y-2 overflow-y-auto px-2 pb-2"
          style={{ minHeight: 24 }}
        >
          {list.cards.map((card) => (
            <CardItem
              key={card.id}
              card={card}
              onClick={() => onCardClick(card.id)}
              disabled={!canWrite}
            />
          ))}
        </div>
      </SortableContext>

      {canWrite ? (
        <div className="p-2 pt-0">
          {isAddingCard ? (
            <div className="space-y-2">
              <Input
                autoFocus
                placeholder="Card title"
                value={cardTitle}
                onChange={(e) => setCardTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitCard();
                  if (e.key === 'Escape') {
                    setCardTitle('');
                    setIsAddingCard(false);
                  }
                }}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={submitCard} disabled={!cardTitle.trim()}>
                  Add card
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setCardTitle('');
                    setIsAddingCard(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground"
              onClick={() => setIsAddingCard(true)}
            >
              <Plus className="h-4 w-4" />
              Add card
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
