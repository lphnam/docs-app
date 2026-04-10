import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ticketsApi } from '@/lib/api';
import type { CreateTicketInput, UpdateTicketInput, TicketFilters, Ticket } from '@/types';

const MOCK_TICKETS: Ticket[] = [
  {
    id: 'ticket-1',
    title: 'Set up CI/CD pipeline for docs-app',
    description: 'Configure GitHub Actions to run tests and deploy on merge to main.',
    status: 'done',
    priority: 'high',
    assignee: null,
    epic: { id: 'epic-1', title: 'SDK Core Integration', description: null, status: 'open', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-04-01T00:00:00Z' },
    sprint: { id: 'sprint-1', title: 'Sprint 1 — Foundation', startDate: '2026-03-01', endDate: '2026-03-14', status: 'completed', createdAt: '2026-02-28T00:00:00Z', updatedAt: '2026-03-14T00:00:00Z' },
    labels: [{ id: 'label-5', name: 'backend', color: '#6b7280' }],
    position: 0,
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-03-10T00:00:00Z',
  },
  {
    id: 'ticket-2',
    title: 'Implement Kanban board drag-and-drop',
    description: 'Use @dnd-kit to enable dragging tickets between columns.',
    status: 'done',
    priority: 'high',
    assignee: null,
    epic: { id: 'epic-1', title: 'SDK Core Integration', description: null, status: 'open', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-04-01T00:00:00Z' },
    sprint: { id: 'sprint-1', title: 'Sprint 1 — Foundation', startDate: '2026-03-01', endDate: '2026-03-14', status: 'completed', createdAt: '2026-02-28T00:00:00Z', updatedAt: '2026-03-14T00:00:00Z' },
    labels: [{ id: 'label-2', name: 'feature', color: '#3b82f6' }],
    position: 1,
    createdAt: '2026-03-02T00:00:00Z',
    updatedAt: '2026-03-12T00:00:00Z',
  },
  {
    id: 'ticket-3',
    title: 'Add Shiki syntax highlighting to DocViewer',
    description: null,
    status: 'in_progress',
    priority: 'medium',
    assignee: null,
    epic: { id: 'epic-2', title: 'Analytics Dashboard', description: 'Build reporting and analytics for ad performance', status: 'open', createdAt: '2026-03-15T00:00:00Z', updatedAt: '2026-04-05T00:00:00Z' },
    sprint: { id: 'sprint-2', title: 'Sprint 2 — Core Features', startDate: '2026-03-15', endDate: '2026-03-28', status: 'active', createdAt: '2026-03-14T00:00:00Z', updatedAt: '2026-03-15T00:00:00Z' },
    labels: [{ id: 'label-3', name: 'docs', color: '#8b5cf6' }],
    position: 0,
    createdAt: '2026-03-15T00:00:00Z',
    updatedAt: '2026-03-20T00:00:00Z',
  },
  {
    id: 'ticket-4',
    title: 'Fix CORS issue with Vite proxy',
    description: 'API client was using absolute URL, bypassing the Vite dev proxy.',
    status: 'done',
    priority: 'critical',
    assignee: null,
    epic: null,
    sprint: { id: 'sprint-2', title: 'Sprint 2 — Core Features', startDate: '2026-03-15', endDate: '2026-03-28', status: 'active', createdAt: '2026-03-14T00:00:00Z', updatedAt: '2026-03-15T00:00:00Z' },
    labels: [{ id: 'label-1', name: 'bug', color: '#ef4444' }],
    position: 0,
    createdAt: '2026-04-09T00:00:00Z',
    updatedAt: '2026-04-09T00:00:00Z',
  },
  {
    id: 'ticket-5',
    title: 'Write API integration tests for tickets endpoint',
    description: null,
    status: 'todo',
    priority: 'medium',
    assignee: null,
    epic: { id: 'epic-1', title: 'SDK Core Integration', description: null, status: 'open', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-04-01T00:00:00Z' },
    sprint: null,
    labels: [{ id: 'label-5', name: 'backend', color: '#6b7280' }],
    position: 0,
    createdAt: '2026-04-08T00:00:00Z',
    updatedAt: '2026-04-08T00:00:00Z',
  },
  {
    id: 'ticket-6',
    title: 'Performance audit on doc tree rendering',
    description: null,
    status: 'backlog',
    priority: 'low',
    assignee: null,
    epic: { id: 'epic-2', title: 'Analytics Dashboard', description: 'Build reporting and analytics for ad performance', status: 'open', createdAt: '2026-03-15T00:00:00Z', updatedAt: '2026-04-05T00:00:00Z' },
    sprint: null,
    labels: [{ id: 'label-4', name: 'performance', color: '#f97316' }],
    position: 0,
    createdAt: '2026-04-07T00:00:00Z',
    updatedAt: '2026-04-07T00:00:00Z',
  },
];

export function useTickets(filters?: TicketFilters) {
  const queryClient = useQueryClient();

  const { data: tickets, isLoading, error } = useQuery({
    queryKey: ['tickets', filters],
    queryFn: () => ticketsApi.getAll(filters),
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateTicketInput) => ticketsApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...input }: UpdateTicketInput & { id: string }) => ticketsApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ticketsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets'] }),
  });

  return {
    tickets: error ? MOCK_TICKETS : tickets,
    isLoading: isLoading && !error,
    createTicket: createMutation.mutate,
    updateTicket: updateMutation.mutate,
    deleteTicket: deleteMutation.mutate,
  };
}

export function useTicket(id: string) {
  return useQuery({
    queryKey: ['tickets', id],
    queryFn: () => ticketsApi.getOne(id),
    enabled: !!id,
  });
}

export function useTicketComments(id: string) {
  const queryClient = useQueryClient();

  const { data: comments } = useQuery({
    queryKey: ['tickets', id, 'comments'],
    queryFn: () => ticketsApi.getComments(id),
    enabled: !!id,
  });

  const addMutation = useMutation({
    mutationFn: (body: string) => ticketsApi.addComment(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets', id, 'comments'] }),
  });

  return { comments, addComment: addMutation.mutate };
}

export function useTicketActivity(id: string) {
  return useQuery({
    queryKey: ['tickets', id, 'activity'],
    queryFn: () => ticketsApi.getActivity(id),
    enabled: !!id,
  });
}
