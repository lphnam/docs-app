import { useTickets } from '@/hooks/useTickets';
import { useEpics } from '@/hooks/useEpics';
import { useSprints } from '@/hooks/useSprints';
import { useLabels } from '@/hooks/useLabels';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { LabelBadge } from './LabelBadge';
import { formatDate } from '@/lib/utils';
import type { Ticket, TicketActivity, UpdateTicketInput } from '@/types';

interface TicketDetailProps {
  ticket: Ticket;
  activity: TicketActivity[];
}

const toStr = (v: unknown) => (typeof v === 'string' ? v : String(v ?? ''));

export function TicketDetail({ ticket, activity }: TicketDetailProps) {
  const { updateTicket } = useTickets();
  const { epics } = useEpics();
  const { sprints } = useSprints();
  const { labels } = useLabels();

  const update = (patch: UpdateTicketInput) =>
    updateTicket({ id: ticket.id, ...patch });

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b">
        <h3 className="text-sm font-semibold">Details</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground uppercase tracking-wider">Status</Label>
          <Select value={ticket.status} onValueChange={(v) => update({ status: v as Ticket['status'] })}>
            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="backlog">Backlog</SelectItem>
              <SelectItem value="todo">To Do</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="done">Done</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground uppercase tracking-wider">Priority</Label>
          <Select value={ticket.priority} onValueChange={(v) => update({ priority: v as Ticket['priority'] })}>
            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground uppercase tracking-wider">Epic</Label>
          <Select value={ticket.epic?.id ?? '__none__'} onValueChange={(v) => update({ epicId: v === '__none__' ? undefined : v })}>
            <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="None" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">None</SelectItem>
              {(epics ?? []).map((e) => (
                <SelectItem key={e.id} value={e.id}>{e.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground uppercase tracking-wider">Sprint</Label>
          <Select value={ticket.sprint?.id ?? '__none__'} onValueChange={(v) => update({ sprintId: v === '__none__' ? undefined : v })}>
            <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="None" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">None</SelectItem>
              {(sprints ?? []).map((s) => (
                <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground uppercase tracking-wider">Labels</Label>
          <div className="flex flex-wrap gap-1.5">
            {ticket.labels.map((l) => <LabelBadge key={l.id} label={l} />)}
            {ticket.labels.length === 0 && <span className="text-xs text-muted-foreground">None</span>}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {(labels ?? []).map((l) => {
              const active = ticket.labels.some((tl) => tl.id === l.id);
              const newIds = active
                ? ticket.labels.filter((tl) => tl.id !== l.id).map((tl) => tl.id)
                : [...ticket.labels.map((tl) => tl.id), l.id];
              return (
                <button
                  key={l.id}
                  onClick={() => update({ labelIds: newIds })}
                  className={`text-xs px-1.5 py-0.5 rounded border transition-opacity ${active ? 'opacity-100' : 'opacity-40 hover:opacity-70'}`}
                  style={{ borderColor: l.color, color: l.color }}
                >
                  {l.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground uppercase tracking-wider">Created</Label>
          <p className="text-sm">{formatDate(ticket.createdAt)}</p>
        </div>

        {activity.length > 0 && (
          <div className="space-y-2 pt-2 border-t">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Activity</Label>
            <div className="space-y-2">
              {activity.map((a) => (
                <div key={a.id} className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{a.actor.name ?? a.actor.email}</span>{' '}
                  {a.type === 'created' && 'created this ticket'}
                  {a.type === 'status_changed' && `changed status to ${toStr(a.payload['to'])}`}
                  {a.type === 'assigned' && `assigned to ${toStr(a.payload['assignee'])}`}
                  {a.type === 'commented' && 'added a comment'}
                  {!['created', 'status_changed', 'assigned', 'commented'].includes(a.type) && a.type}
                  <span className="ml-1">{formatDate(a.createdAt)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
