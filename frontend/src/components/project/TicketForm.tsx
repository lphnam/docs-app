import { useState, useEffect } from 'react';
import { useTickets } from '@/hooks/useTickets';
import { useEpics } from '@/hooks/useEpics';
import { useSprints } from '@/hooks/useSprints';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import type { Ticket, CreateTicketInput, UpdateTicketInput, TicketStatus, TicketPriority } from '@/types';

interface TicketFormProps {
  open: boolean;
  onClose: () => void;
  ticket?: Ticket;
}

export function TicketForm({ open, onClose, ticket }: TicketFormProps) {
  const { createTicket, updateTicket } = useTickets();
  const { epics } = useEpics();
  const { sprints } = useSprints();

  const [title, setTitle] = useState(ticket?.title ?? '');
  const [description, setDescription] = useState(ticket?.description ?? '');
  const [status, setStatus] = useState<TicketStatus>(ticket?.status ?? 'backlog');
  const [priority, setPriority] = useState<TicketPriority>(ticket?.priority ?? 'medium');
  const [epicId, setEpicId] = useState(ticket?.epic?.id ?? '__none__');
  const [sprintId, setSprintId] = useState(ticket?.sprint?.id ?? '__none__');

  useEffect(() => {
    setTitle(ticket?.title ?? '');
    setDescription(ticket?.description ?? '');
    setStatus(ticket?.status ?? 'backlog');
    setPriority(ticket?.priority ?? 'medium');
    setEpicId(ticket?.epic?.id ?? '__none__');
    setSprintId(ticket?.sprint?.id ?? '__none__');
  }, [ticket?.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (ticket) {
      const input: UpdateTicketInput & { id: string } = {
        id: ticket.id,
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        epicId: epicId === '__none__' ? undefined : epicId,
        sprintId: sprintId === '__none__' ? undefined : sprintId,
      };
      updateTicket(input, { onSuccess: onClose });
    } else {
      const input: CreateTicketInput = {
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        epicId: epicId === '__none__' ? undefined : epicId,
        sprintId: sprintId === '__none__' ? undefined : sprintId,
      };
      createTicket(input, { onSuccess: onClose });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{ticket ? 'Edit Ticket' : 'New Ticket'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short title" required autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="desc">Description</Label>
            <Textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Markdown supported…" rows={4} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as TicketStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="backlog">Backlog</SelectItem>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as TicketPriority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Epic</Label>
              <Select value={epicId} onValueChange={setEpicId}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {(epics ?? []).map((e) => (
                    <SelectItem key={e.id} value={e.id}>{e.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Sprint</Label>
              <Select value={sprintId} onValueChange={setSprintId}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {(sprints ?? []).map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">{ticket ? 'Save changes' : 'Create ticket'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
