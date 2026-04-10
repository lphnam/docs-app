import { useState } from 'react';
import { useEpics } from '@/hooks/useEpics';
import { useTickets } from '@/hooks/useTickets';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Plus, Trash2 } from 'lucide-react';

function CreateEpicDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { createEpic } = useEpics();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createEpic(
      { title: title.trim(), description: description.trim() || undefined },
      { onSuccess: () => { setTitle(''); setDescription(''); onClose(); } },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader><DialogTitle>New Epic</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Title *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Epic name" required autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="What does this epic cover?" />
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

export function EpicsPage() {
  const { epics, deleteEpic, updateEpic } = useEpics();
  const { tickets } = useTickets();
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Epics</h1>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-1" /> New Epic
        </Button>
      </div>

      <div className="space-y-4">
        {(epics ?? []).length === 0 && (
          <p className="text-center py-12 text-muted-foreground">No epics yet.</p>
        )}
        {(epics ?? []).map((epic) => {
          const epicTickets = (tickets ?? []).filter((t) => t.epic?.id === epic.id);
          const done = epicTickets.filter((t) => t.status === 'done').length;
          const pct = epicTickets.length > 0 ? Math.round((done / epicTickets.length) * 100) : 0;

          return (
            <Card key={epic.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{epic.title}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={epic.status === 'open' ? 'default' : 'secondary'}>
                      {epic.status === 'open' ? 'Open' : 'Closed'}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateEpic({ id: epic.id, status: epic.status === 'open' ? 'closed' : 'open' })}
                    >
                      {epic.status === 'open' ? 'Close' : 'Reopen'}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-muted-foreground"
                      onClick={() => deleteEpic(epic.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                {epic.description && <p className="text-sm text-muted-foreground">{epic.description}</p>}
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-muted rounded-full h-1.5 overflow-hidden">
                    <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">{done}/{epicTickets.length} done</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <CreateEpicDialog open={showForm} onClose={() => setShowForm(false)} />
    </div>
  );
}
