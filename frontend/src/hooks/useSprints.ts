import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sprintsApi } from '@/lib/api';
import type { CreateSprintInput, Sprint } from '@/types';

const MOCK_SPRINTS: Sprint[] = [
  {
    id: 'sprint-1',
    title: 'Sprint 1 — Foundation',
    startDate: '2026-03-01',
    endDate: '2026-03-14',
    status: 'completed',
    createdAt: '2026-02-28T00:00:00Z',
    updatedAt: '2026-03-14T00:00:00Z',
  },
  {
    id: 'sprint-2',
    title: 'Sprint 2 — Core Features',
    startDate: '2026-03-15',
    endDate: '2026-03-28',
    status: 'active',
    createdAt: '2026-03-14T00:00:00Z',
    updatedAt: '2026-03-15T00:00:00Z',
  },
  {
    id: 'sprint-3',
    title: 'Sprint 3 — Polish',
    startDate: '2026-03-29',
    endDate: '2026-04-11',
    status: 'planned',
    createdAt: '2026-03-28T00:00:00Z',
    updatedAt: '2026-03-28T00:00:00Z',
  },
];

export function useSprints() {
  const queryClient = useQueryClient();

  const { data: sprints, isLoading, error } = useQuery({
    queryKey: ['sprints'],
    queryFn: () => sprintsApi.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateSprintInput) => sprintsApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sprints'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...input }: Partial<CreateSprintInput> & { id: string }) =>
      sprintsApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sprints'] }),
  });

  const startMutation = useMutation({
    mutationFn: (id: string) => sprintsApi.start(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sprints'] }),
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => sprintsApi.complete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sprints'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => sprintsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sprints'] }),
  });

  return {
    sprints: error ? MOCK_SPRINTS : sprints,
    isLoading: isLoading && !error,
    createSprint: createMutation.mutate,
    updateSprint: updateMutation.mutate,
    startSprint: startMutation.mutate,
    completeSprint: completeMutation.mutate,
    deleteSprint: deleteMutation.mutate,
  };
}
