import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCorners,
  useDroppable,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useTickets } from '@/hooks/useTickets';
import { TicketCard } from '@/components/project/TicketCard';
import { cn } from '@/lib/utils';
import type { Ticket, TicketStatus } from '@/types';

const COLUMNS: { id: TicketStatus; label: string }[] = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'todo', label: 'To Do' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
];

function BoardColumn({ status, label, tickets }: { status: TicketStatus; label: string; tickets: Ticket[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'w-72 shrink-0 rounded-lg bg-muted/30 p-3 flex flex-col gap-2 min-h-[200px]',
        isOver && 'ring-2 ring-primary bg-primary/5',
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-semibold">{label}</h3>
        <span className="text-xs text-muted-foreground bg-muted rounded-full px-2 py-0.5">{tickets.length}</span>
      </div>
      <SortableContext items={tickets.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        {tickets.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} />
        ))}
      </SortableContext>
    </div>
  );
}

export function BoardPage() {
  const { tickets, updateTicket } = useTickets();
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const ticket = tickets?.find((t) => t.id === event.active.id);
    if (ticket) setActiveTicket(ticket);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTicket(null);
    const { active, over } = event;
    if (!over) return;

    const ticketId = String(active.id);
    const overId = String(over.id);
    const newStatus = COLUMNS.find((c) => c.id === overId)?.id;
    if (newStatus) {
      updateTicket({ id: ticketId, status: newStatus });
    }
  };

  return (
    <div className="flex-1 overflow-x-auto overflow-y-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Board</h1>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 pb-4">
          {COLUMNS.map((col) => (
            <BoardColumn
              key={col.id}
              status={col.id}
              label={col.label}
              tickets={(tickets ?? []).filter((t) => t.status === col.id)}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTicket && (
            <div className="rotate-2 opacity-90 w-72">
              <div className="rounded-md bg-card border p-3 shadow-xl">
                <p className="text-sm font-medium">{activeTicket.title}</p>
              </div>
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
