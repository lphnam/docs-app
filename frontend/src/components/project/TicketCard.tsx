import { useNavigate } from 'react-router-dom';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cn } from '@/lib/utils';
import { PriorityBadge } from './PriorityBadge';
import { LabelBadge } from './LabelBadge';
import type { Ticket } from '@/types';

interface TicketCardProps {
  ticket: Ticket;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const navigate = useNavigate();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: ticket.id,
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
      className={cn(
        'rounded-md bg-card border p-3 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow',
        isDragging && 'opacity-40 shadow-lg ring-2 ring-primary',
      )}
      onClick={() => navigate(`/tickets/${ticket.id}`)}
    >
      <p className="text-sm font-medium mb-2 line-clamp-2">{ticket.title}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={ticket.priority} />
        {ticket.labels.map((l) => <LabelBadge key={l.id} label={l} />)}
        {ticket.assignee && (
          <span className="text-xs text-muted-foreground ml-auto truncate max-w-[80px]">
            {ticket.assignee.name ?? ticket.assignee.email}
          </span>
        )}
      </div>
    </div>
  );
}
