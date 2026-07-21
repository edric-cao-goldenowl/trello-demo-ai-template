import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { ArrowLeft, Plus, Settings } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ListColumn } from '@/components/board/ListColumn';
import { CardItem } from '@/components/board/CardItem';
import { CardModal } from '@/components/board/CardModal';
import { useBoard, useCurrentBoardRole } from '@/hooks/useBoards';
import { useCreateList, useDeleteList, useUpdateList } from '@/hooks/useLists';
import { useCreateCard, useUpdateCard } from '@/hooks/useCards';
import type { Card, ListWithCards } from '@/types';

export default function BoardPage(): ReactNode {
  const { id } = useParams<{ id: string }>();
  const boardId = id as string;
  const { data: board, isLoading } = useBoard(boardId);
  const role = useCurrentBoardRole(boardId);
  const canWrite = role !== null && role !== 'VIEWER';

  const createList = useCreateList(boardId);
  const updateList = useUpdateList(boardId);
  const deleteList = useDeleteList(boardId);
  const createCard = useCreateCard(boardId);
  const updateCard = useUpdateCard(boardId);

  const [lists, setLists] = useState<ListWithCards[]>([]);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState('');

  useEffect(() => {
    if (board) setLists(board.lists);
  }, [board]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  function findListIndexByCardId(cardId: string, source: ListWithCards[]): number {
    return source.findIndex((list) => list.cards.some((card) => card.id === cardId));
  }

  function handleDragStart(event: DragStartEvent): void {
    const { active } = event;
    if (active.data.current?.type === 'card') {
      const listIndex = findListIndexByCardId(active.id as string, lists);
      const card = listIndex !== -1 ? lists[listIndex].cards.find((c) => c.id === active.id) : null;
      setActiveCard(card ?? null);
    }
  }

  function handleDragOver(event: DragOverEvent): void {
    const { active, over } = event;
    if (!over || active.data.current?.type !== 'card') return;
    const activeId = active.id as string;
    const overId = over.id as string;
    if (activeId === overId) return;

    setLists((prev) => {
      const sourceListIndex = findListIndexByCardId(activeId, prev);
      if (sourceListIndex === -1) return prev;

      const overType = over.data.current?.type;
      let destListIndex = -1;
      let destCardIndex = -1;

      if (overType === 'card') {
        destListIndex = findListIndexByCardId(overId, prev);
        if (destListIndex === -1) return prev;
        destCardIndex = prev[destListIndex].cards.findIndex((c) => c.id === overId);
      } else if (overType === 'list') {
        destListIndex = prev.findIndex((l) => l.id === overId);
        if (destListIndex === -1) return prev;
        destCardIndex = prev[destListIndex].cards.length;
      } else {
        return prev;
      }

      const sourceCardIndex = prev[sourceListIndex].cards.findIndex((c) => c.id === activeId);

      if (sourceListIndex === destListIndex) {
        if (sourceCardIndex === destCardIndex) return prev;
        const newLists = [...prev];
        newLists[sourceListIndex] = {
          ...newLists[sourceListIndex],
          cards: arrayMove(prev[sourceListIndex].cards, sourceCardIndex, destCardIndex),
        };
        return newLists;
      }

      const newLists = prev.map((l) => ({ ...l, cards: [...l.cards] }));
      const [movedCard] = newLists[sourceListIndex].cards.splice(sourceCardIndex, 1);
      const updatedCard = { ...movedCard, listId: newLists[destListIndex].id };
      newLists[destListIndex].cards.splice(destCardIndex, 0, updatedCard);
      return newLists;
    });
  }

  function handleDragEnd(event: DragEndEvent): void {
    const { active, over } = event;
    setActiveCard(null);
    if (!over || !board) return;

    const activeType = active.data.current?.type;

    if (activeType === 'list') {
      const oldIndex = lists.findIndex((l) => l.id === active.id);
      const newIndex = lists.findIndex((l) => l.id === over.id);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

      const reordered = arrayMove(lists, oldIndex, newIndex);
      setLists(reordered);
      reordered.forEach((list, index) => {
        const original = board.lists.find((l) => l.id === list.id);
        if (original && original.position !== index) {
          updateList.mutate({ id: list.id, payload: { position: index } });
        }
      });
      return;
    }

    if (activeType === 'card') {
      const cardId = active.id as string;
      const destListIndex = findListIndexByCardId(cardId, lists);
      if (destListIndex === -1) return;
      const destList = lists[destListIndex];
      const destIndex = destList.cards.findIndex((c) => c.id === cardId);

      const allOriginalCards = board.lists.flatMap((l) => l.cards);
      const originalCard = allOriginalCards.find((c) => c.id === cardId);

      if (
        !originalCard ||
        originalCard.listId !== destList.id ||
        originalCard.position !== destIndex
      ) {
        updateCard.mutate({
          id: cardId,
          payload: { listId: destList.id, position: destIndex },
        });
      }

      destList.cards.forEach((card, index) => {
        if (card.id === cardId) return;
        const original = allOriginalCards.find((c) => c.id === card.id);
        if (original && original.position !== index) {
          updateCard.mutate({ id: card.id, payload: { position: index } });
        }
      });

      if (originalCard && originalCard.listId !== destList.id) {
        const sourceList = lists.find((l) => l.id === originalCard.listId);
        sourceList?.cards.forEach((card, index) => {
          const original = allOriginalCards.find((c) => c.id === card.id);
          if (original && original.position !== index) {
            updateCard.mutate({ id: card.id, payload: { position: index } });
          }
        });
      }
    }
  }

  function handleAddList(): void {
    const trimmed = newListName.trim();
    if (!trimmed) return;
    createList.mutate({ name: trimmed });
    setNewListName('');
    setIsAddingList(false);
  }

  function handleAddCard(listId: string, title: string): void {
    createCard.mutate({ listId, payload: { title } });
  }

  if (isLoading || !board) {
    return (
      <AppShell>
        <div className="flex h-[calc(100vh-56px)] items-center justify-center text-sm text-muted-foreground">
          Loading board…
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex h-[calc(100vh-56px)] flex-col">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              to={`/workspaces/${board.workspaceId}`}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-lg font-semibold">{board.name}</h1>
            {role ? (
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                {role}
              </span>
            ) : null}
          </div>
          <Link to={`/boards/${board.id}/settings`}>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4" />
              Members
            </Button>
          </Link>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="scrollbar-thin flex flex-1 gap-4 overflow-x-auto p-4">
            <SortableContext
              items={lists.map((l) => l.id)}
              strategy={horizontalListSortingStrategy}
            >
              {lists.map((list) => (
                <ListColumn
                  key={list.id}
                  list={list}
                  canWrite={canWrite}
                  onCardClick={setSelectedCardId}
                  onAddCard={handleAddCard}
                  onRenameList={(listId, name) => updateList.mutate({ id: listId, payload: { name } })}
                  onDeleteList={(listId) => deleteList.mutate(listId)}
                />
              ))}
            </SortableContext>

            {canWrite ? (
              <div className="w-72 shrink-0">
                {isAddingList ? (
                  <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-2">
                    <Input
                      autoFocus
                      placeholder="List name"
                      value={newListName}
                      onChange={(e) => setNewListName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddList();
                        if (e.key === 'Escape') {
                          setNewListName('');
                          setIsAddingList(false);
                        }
                      }}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleAddList} disabled={!newListName.trim()}>
                        Add list
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setNewListName('');
                          setIsAddingList(false);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-muted-foreground"
                    onClick={() => setIsAddingList(true)}
                  >
                    <Plus className="h-4 w-4" />
                    Add list
                  </Button>
                )}
              </div>
            ) : null}
          </div>

          <DragOverlay>
            {activeCard ? <CardItem card={activeCard} onClick={() => undefined} disabled /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      {selectedCardId ? (
        <CardModal
          boardId={boardId}
          cardId={selectedCardId}
          canWrite={canWrite}
          onClose={() => setSelectedCardId(null)}
        />
      ) : null}
    </AppShell>
  );
}
