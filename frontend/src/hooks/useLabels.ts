import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { labelsApi } from '@/lib/api';

export function useLabels() {
  const queryClient = useQueryClient();

  const { data: labels, isLoading } = useQuery({
    queryKey: ['labels'],
    queryFn: () => labelsApi.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: ({ name, color }: { name: string; color: string }) =>
      labelsApi.create(name, color),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['labels'] }),
  });

  return { labels, isLoading, createLabel: createMutation.mutate };
}
