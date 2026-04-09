import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useTicket, useTicketComments, useTicketActivity } from '@/hooks/useTickets';
import { DocViewer } from '@/components/docs/DocViewer';
import { TicketDetail } from '@/components/project/TicketDetail';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export function TicketPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  if (!id) return null;
  const { data: ticket, isLoading } = useTicket(id);
  const { comments, addComment } = useTicketComments(id);
  const { data: activity } = useTicketActivity(id);
  const [commentBody, setCommentBody] = useState('');

  if (isLoading) {
    return (
      <div className="flex-1 p-8 space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-4 bg-muted rounded animate-pulse" style={{ width: `${50 + i * 10}%` }} />
        ))}
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex-1 p-8 text-center">
        <p className="text-muted-foreground">Ticket not found.</p>
        <Button variant="link" onClick={() => navigate(-1)}>Go back</Button>
      </div>
    );
  }

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    addComment(commentBody.trim(), { onSuccess: () => setCommentBody('') });
  };

  return (
    <>
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-8">
          <button
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>

          <h1 className="text-2xl font-bold mb-2">{ticket.title}</h1>

          {ticket.description && (
            <div className="mt-6 prose prose-neutral dark:prose-invert max-w-none">
              <DocViewer content={ticket.description} />
            </div>
          )}

          <div className="mt-8">
            <h2 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Comments
              {comments && comments.length > 0 && (
                <span className="text-muted-foreground font-normal">({comments.length})</span>
              )}
            </h2>
            <div className="space-y-4">
              {(comments ?? []).map((c) => (
                <div key={c.id} className="flex gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">{c.author.name ?? c.author.email}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(c.createdAt)}</span>
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{c.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddComment} className="mt-4 space-y-2">
              <Textarea
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Add a comment…"
                rows={3}
                className="text-sm"
              />
              <Button type="submit" size="sm" disabled={!commentBody.trim()}>Add comment</Button>
            </form>
          </div>
        </div>
      </main>

      <aside className="w-72 shrink-0 border-l overflow-hidden flex flex-col">
        <TicketDetail ticket={ticket} activity={activity ?? []} />
      </aside>
    </>
  );
}
