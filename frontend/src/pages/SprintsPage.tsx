import { useState } from 'react';
import { useSprints } from '@/hooks/useSprints';
import { useTickets } from '@/hooks/useTickets';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Plus, Play, CheckCircle, Trash2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { Sprint } from '@/types';

const STATUS_BADGE: Record<Sprint['status'], { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  planned: { label: 'Planned', variant: 'outline' },
  active: { label: 'Active', variant: 'default' },
  completed: { label: 'Completed', variant: 'secondary' },
};

function CreateSprintDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { createSprint } = useSprints();
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createSprint(
      { title: title.trim(), startDate: startDate || undefined, endDate: endDate || undefined },
      {
        onSuccess: () => {
          setTitle('');
          setStartDate('');
          setEndDate('');
          onClose();
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader><DialogTitle>New Sprint</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Title *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sprint 1" required autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Start date</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>End date</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Create</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function SprintsPage() {
  const { sprints, startSprint, completeSprint, deleteSprint } = useSprints();
  const { tickets } = useTickets();
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Sprints</h1>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-1" /> New Sprint
        </Button>
      </div>

      <div className="space-y-4">
        {(sprints ?? []).length === 0 && (
          <p className="text-center py-12 text-muted-foreground">No sprints yet.</p>
        )}
        {(sprints ?? []).map((sprint) => {
          const sprintTickets = (tickets ?? []).filter((t) => t.sprint?.id === sprint.id);
          const done = sprintTickets.filter((t) => t.status === 'done').length;
          const { label, variant } = STATUS_BADGE[sprint.status];

          return (
            <Card key={sprint.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{sprint.title}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={variant}>{label}</Badge>
                    {sprint.status === 'planned' && (
                      <Button size="sm" variant="outline" onClick={() => startSprint(sprint.id)}>
                        <Play className="h-3.5 w-3.5 mr-1" /> Start
                      </Button>
                    )}
                    {sprint.status === 'active' && (
                      <Button size="sm" variant="outline" onClick={() => completeSprint(sprint.id)}>
                        <CheckCircle className="h-3.5 w-3.5 mr-1" /> Complete
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-muted-foreground"
                      onClick={() => deleteSprint(sprint.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                {(sprint.startDate || sprint.endDate) && (
                  <p className="text-xs text-muted-foreground">
                    {sprint.startDate ? formatDate(sprint.startDate) : '?'}
                    {' → '}
                    {sprint.endDate ? formatDate(sprint.endDate) : '?'}
                  </p>
                )}
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {sprintTickets.length} tickets · {done} done
                  {sprintTickets.length > 0 && ` · ${Math.round((done / sprintTickets.length) * 100)}%`}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <CreateSprintDialog open={showForm} onClose={() => setShowForm(false)} />
    </div>
  );
}
