import { useQuery } from '@tanstack/react-query';
import { ticketsApi } from '@/lib/api';
import type { TicketFilters } from '@/types';

export function useTickets(filters?: TicketFilters) {
  const { data: tickets, isLoading } = useQuery({
    queryKey: ['tickets', filters],
    queryFn: () => ticketsApi.getAll(filters),
  });
  return { tickets, isLoading, createTicket: () => {}, updateTicket: () => {}, deleteTicket: () => {} };
}
