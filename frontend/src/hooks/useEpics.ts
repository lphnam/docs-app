import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { epicsApi } from '@/lib/api';
import type { CreateEpicInput, Epic } from '@/types';

const MOCK_EPICS: Epic[] = [
  {
    id: 'epic-1',
    title: 'SDK Core Integration',
    description: 'Integrate the native ad SDK core into the platform',
    status: 'open',
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-04-01T00:00:00Z',
  },
  {
    id: 'epic-2',
    title: 'Analytics Dashboard',
    description: 'Build reporting and analytics for ad performance',
    status: 'open',
    createdAt: '2026-03-15T00:00:00Z',
    updatedAt: '2026-04-05T00:00:00Z',
  },
  {
    id: 'epic-3',
    title: 'Legacy API Cleanup',
    description: null,
    status: 'closed',
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-03-20T00:00:00Z',
  },
];

export function useEpics() {
  const queryClient = useQueryClient();

  const { data: epics, isLoading, error } = useQuery({
    queryKey: ['epics'],
    queryFn: () => epicsApi.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateEpicInput) => epicsApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['epics'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...input }: Partial<CreateEpicInput> & { id: string }) =>
      epicsApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['epics'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => epicsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['epics'] }),
  });

  return {
    epics: error ? MOCK_EPICS : epics,
    isLoading: isLoading && !error,
    createEpic: createMutation.mutate,
    updateEpic: updateMutation.mutate,
    deleteEpic: deleteMutation.mutate,
  };
}
