import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTickets } from '@/hooks/useTickets';
import { useEpics } from '@/hooks/useEpics';
import { TicketForm } from '@/components/project/TicketForm';
import { PriorityBadge } from '@/components/project/PriorityBadge';
import { LabelBadge } from '@/components/project/LabelBadge';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import type { Ticket } from '@/types';

const STATUS_LABEL: Record<Ticket['status'], string> = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export function BacklogPage() {
  const { tickets, isLoading } = useTickets();
  const { epics } = useEpics();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);

  const noEpicTickets = (tickets ?? []).filter((t) => !t.epic);
  const epicGroups = (epics ?? []).map((epic) => ({
    epic,
    tickets: (tickets ?? []).filter((t) => t.epic?.id === epic.id),
  })).filter((g) => g.tickets.length > 0);

  const renderTicket = (ticket: Ticket) => (
    <div
      key={ticket.id}
      className="flex items-center gap-3 px-3 py-2 hover:bg-accent cursor-pointer rounded-md transition-colors"
      onClick={() => navigate(`/tickets/${ticket.id}`)}
    >
      <Badge variant="outline" className="text-xs shrink-0">{STATUS_LABEL[ticket.status]}</Badge>
      <span className="flex-1 text-sm truncate">{ticket.title}</span>
      <PriorityBadge priority={ticket.priority} />
      <div className="flex gap-1">
        {ticket.labels.map((l) => <LabelBadge key={l.id} label={l} />)}
      </div>
      {ticket.assignee && (
        <span className="text-xs text-muted-foreground shrink-0">
          {ticket.assignee.name ?? ticket.assignee.email}
        </span>
      )}
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Backlog</h1>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-1" /> New Ticket
        </Button>
      </div>
      <div className="space-y-6">
        {epicGroups.map(({ epic, tickets: epicTickets }) => (
          <div key={epic.id}>
            <h2 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-primary inline-block" />
              {epic.title}
              <span className="text-muted-foreground font-normal">({epicTickets.length})</span>
            </h2>
            <div className="border rounded-md divide-y">{epicTickets.map(renderTicket)}</div>
          </div>
        ))}
        {noEpicTickets.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold mb-2 text-muted-foreground">No Epic</h2>
            <div className="border rounded-md divide-y">{noEpicTickets.map(renderTicket)}</div>
          </div>
        )}
        {!isLoading && (tickets ?? []).length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p className="mb-3">No tickets yet.</p>
            <Button size="sm" onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-1" /> Create first ticket
            </Button>
          </div>
        )}
      </div>
      <TicketForm open={showForm} onClose={() => setShowForm(false)} />
    </div>
  );
}
