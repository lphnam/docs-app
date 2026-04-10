import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { ticketsApi } from '@/lib/api';
import { cn } from '@/lib/utils';

export function SearchBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const { data: results } = useQuery({
    queryKey: ['tickets', 'search', query],
    queryFn: () => ticketsApi.search(query),
    enabled: query.length >= 2,
  });

  const handleSelect = (id: string) => {
    navigate(`/tickets/${id}`);
    setQuery('');
    setOpen(false);
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search tickets…"
          className="pl-8 h-8 text-sm"
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6"
            onClick={() => setQuery('')}
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {open && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-popover border rounded-md shadow-lg z-50 max-h-64 overflow-y-auto">
          {!results || results.length === 0 ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">No tickets found</p>
          ) : (
            <div>
              {results.map((ticket) => (
                <button
                  key={ticket.id}
                  className={cn('w-full px-3 py-2 text-left text-sm hover:bg-accent transition-colors flex items-center gap-2')}
                  onMouseDown={() => handleSelect(ticket.id)}
                >
                  <span className="flex-1 truncate">{ticket.title}</span>
                  <span className="text-xs text-muted-foreground capitalize shrink-0">
                    {ticket.status.replace('_', ' ')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
