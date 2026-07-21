import type { ReactNode } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CalendarDays } from 'lucide-react';
import type { Card } from '@/types';
import { cn, formatDate, initials } from '@/lib/utils';

interface CardItemProps {
  card: Card;
  onClick: () => void;
  disabled: boolean;
}

export function CardItem({ card, onClick, disabled }: CardItemProps): ReactNode {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', listId: card.listId },
    disabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={cn(
        'group cursor-pointer overflow-hidden rounded-md border border-border bg-background shadow-sm transition-shadow hover:shadow-md',
        isDragging && 'opacity-40',
      )}
    >
      {card.coverColor ? (
        <div className="h-2 w-full" style={{ backgroundColor: card.coverColor }} />
      ) : null}
      <div className="space-y-2 p-2.5">
        {card.cardLabels.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {card.cardLabels.map((link) => (
              <span
                key={link.labelId}
                className="rounded-full px-2 py-0.5 text-[10px] font-medium text-white"
                style={{ backgroundColor: link.label.color }}
              >
                {link.label.name}
              </span>
            ))}
          </div>
        ) : null}
        <p className="text-sm leading-snug text-foreground">{card.title}</p>
        {card.dueDate || card.assignees.length > 0 ? (
          <div className="flex items-center justify-between">
            {card.dueDate ? (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <CalendarDays className="h-3 w-3" />
                {formatDate(card.dueDate)}
              </span>
            ) : (
              <span />
            )}
            {card.assignees.length > 0 ? (
              <div className="flex -space-x-1.5">
                {card.assignees.slice(0, 3).map((link) => (
                  <span
                    key={link.userId}
                    title={link.user.name}
                    className="flex h-5 w-5 items-center justify-center rounded-full border border-background bg-primary text-[9px] font-semibold text-primary-foreground"
                  >
                    {initials(link.user.name)}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
