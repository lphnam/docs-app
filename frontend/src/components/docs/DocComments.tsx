import { useState } from 'react';
import { useDocComments } from '@/hooks/useDocComments';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { CheckCircle, MessageSquare, CornerDownRight } from 'lucide-react';
import type { DocComment } from '@/types';

interface DocCommentItemProps {
  comment: DocComment;
  onResolve: (id: string) => void;
  onReply: (parentId: string) => void;
  replies: DocComment[];
}

function DocCommentItem({ comment, onResolve, onReply, replies }: DocCommentItemProps) {
  return (
    <div className={`p-3 rounded-md border ${comment.resolved ? 'opacity-50' : 'bg-card'}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium">{comment.author.name ?? comment.author.email}</span>
            <span className="text-xs text-muted-foreground">{formatDate(comment.createdAt)}</span>
            {comment.resolved && <Badge variant="secondary" className="text-xs">Resolved</Badge>}
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{comment.body}</p>
        </div>
        {!comment.resolved && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0"
            onClick={() => onResolve(comment.id)}
            aria-label="Resolve comment"
          >
            <CheckCircle className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
      {replies.length > 0 && (
        <div className="mt-2 ml-3 space-y-2 border-l pl-3">
          {replies.map((reply) => (
            <div key={reply.id} className="text-sm">
              <div className="flex items-center gap-2 mb-0.5">
                <CornerDownRight className="h-3 w-3 text-muted-foreground" />
                <span className="font-medium text-xs">{reply.author.name ?? reply.author.email}</span>
                <span className="text-xs text-muted-foreground">{formatDate(reply.createdAt)}</span>
              </div>
              <p className="leading-relaxed whitespace-pre-wrap pl-5">{reply.body}</p>
            </div>
          ))}
        </div>
      )}
      {!comment.resolved && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 h-auto px-0 py-0 text-xs text-muted-foreground hover:text-foreground hover:bg-transparent flex items-center gap-1"
          onClick={() => onReply(comment.id)}
        >
          <MessageSquare className="h-3 w-3" /> Reply
        </Button>
      )}
    </div>
  );
}

interface DocCommentsProps {
  filePath: string;
}

export function DocComments({ filePath }: DocCommentsProps) {
  const { comments, addComment, resolveComment } = useDocComments(filePath);
  const { user } = useAuth();
  const [body, setBody] = useState('');
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [showResolved, setShowResolved] = useState(false);

  if (!filePath) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Select a document to see comments
      </div>
    );
  }

  const threads = (comments ?? []).filter((c) => !c.parentId);
  const getReplies = (parentId: string) => (comments ?? []).filter((c) => c.parentId === parentId);
  const visibleThreads = showResolved ? threads : threads.filter((c) => !c.resolved);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim() || !filePath) return;
    addComment(
      { filePath, body: body.trim(), parentId: replyToId ?? undefined },
      {
        onSuccess: () => {
          setBody('');
          setReplyToId(null);
        },
      },
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b flex items-center justify-between shrink-0">
        <h3 className="text-sm font-semibold flex items-center gap-1.5">
          <MessageSquare className="h-4 w-4" />
          Comments
          {comments && comments.length > 0 && (
            <span className="text-muted-foreground font-normal">({comments.length})</span>
          )}
        </h3>
        {threads.some((c) => c.resolved) && (
          <Button
            variant="ghost"
            size="sm"
            className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground hover:bg-transparent"
            onClick={() => setShowResolved((v) => !v)}
          >
            {showResolved ? 'Hide resolved' : 'Show resolved'}
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {visibleThreads.length === 0 && (
          <p className="text-center text-xs text-muted-foreground py-4">No comments yet</p>
        )}
        {visibleThreads.map((comment) => (
          <DocCommentItem
            key={comment.id}
            comment={comment}
            onResolve={resolveComment}
            onReply={(id) => setReplyToId(id)}
            replies={getReplies(comment.id)}
          />
        ))}
      </div>

      <div className="p-3 border-t shrink-0">
        {replyToId && (
          <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
            <CornerDownRight className="h-3 w-3" />
            Replying to a comment
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0 text-xs"
              onClick={() => setReplyToId(null)}
            >
              cancel
            </Button>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-2">
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Add a comment…"
            className="text-sm min-h-[60px] resize-none"
          />
          <Button type="submit" size="sm" className="w-full" disabled={!body.trim()}>
            {replyToId ? 'Reply' : 'Comment'}
          </Button>
        </form>
      </div>
    </div>
  );
}
