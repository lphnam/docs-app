import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sprintsApi } from '@/lib/api';
import type { CreateSprintInput } from '@/types';

export function useSprints() {
  const queryClient = useQueryClient();

  const { data: sprints, isLoading } = useQuery({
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
    sprints,
    isLoading,
    createSprint: createMutation.mutate,
    updateSprint: updateMutation.mutate,
    startSprint: startMutation.mutate,
    completeSprint: completeMutation.mutate,
    deleteSprint: deleteMutation.mutate,
  };
}
