import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { epicsApi } from '@/lib/api';
import type { CreateEpicInput } from '@/types';

export function useEpics() {
  const queryClient = useQueryClient();

  const { data: epics, isLoading } = useQuery({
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
    epics,
    isLoading,
    createEpic: createMutation.mutate,
    updateEpic: updateMutation.mutate,
    deleteEpic: deleteMutation.mutate,
  };
}
