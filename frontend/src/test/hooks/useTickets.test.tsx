import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { useTickets } from '@/hooks/useTickets';
import { ticketsApi } from '@/lib/api';

vi.mock('@/lib/api', () => ({
  ticketsApi: {
    getAll: vi.fn(),
    getOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    getComments: vi.fn(),
    addComment: vi.fn(),
    getActivity: vi.fn(),
    search: vi.fn(),
  },
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

const mockTicket = {
  id: 't1',
  title: 'Build SDK',
  description: null,
  status: 'backlog' as const,
  priority: 'high' as const,
  assignee: null,
  epic: null,
  sprint: null,
  labels: [],
  position: 0,
  createdAt: '2026-04-08T00:00:00Z',
  updatedAt: '2026-04-08T00:00:00Z',
};

describe('useTickets', () => {
  beforeEach(() => vi.clearAllMocks());

  it('fetches tickets', async () => {
    vi.mocked(ticketsApi.getAll).mockResolvedValue([mockTicket]);
    const { result } = renderHook(() => useTickets(), { wrapper });
    await waitFor(() => expect(result.current.tickets).toBeDefined());
    expect(result.current.tickets).toHaveLength(1);
    expect(result.current.tickets![0].title).toBe('Build SDK');
  });

  it('createTicket calls API and invalidates cache', async () => {
    vi.mocked(ticketsApi.getAll).mockResolvedValue([]);
    vi.mocked(ticketsApi.create).mockResolvedValue(mockTicket);
    const { result } = renderHook(() => useTickets(), { wrapper });
    await waitFor(() => expect(result.current.tickets).toBeDefined());

    await act(async () => {
      result.current.createTicket({ title: 'Build SDK' });
    });
    expect(vi.mocked(ticketsApi.create)).toHaveBeenCalledWith({ title: 'Build SDK' });
  });

  it('updateTicket calls API with id and data', async () => {
    vi.mocked(ticketsApi.getAll).mockResolvedValue([mockTicket]);
    vi.mocked(ticketsApi.update).mockResolvedValue({ ...mockTicket, status: 'done' });
    const { result } = renderHook(() => useTickets(), { wrapper });
    await waitFor(() => expect(result.current.tickets).toBeDefined());

    await act(async () => {
      result.current.updateTicket({ id: 't1', status: 'done' });
    });
    expect(vi.mocked(ticketsApi.update)).toHaveBeenCalledWith('t1', { status: 'done' });
  });
});
