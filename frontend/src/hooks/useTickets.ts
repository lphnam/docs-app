import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ticketsApi } from '@/lib/api';
import type { CreateTicketInput, UpdateTicketInput, TicketFilters } from '@/types';

export function useTickets(filters?: TicketFilters) {
  const queryClient = useQueryClient();

  const { data: tickets, isLoading } = useQuery({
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
    tickets,
    isLoading,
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
