import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { labelsApi } from '@/lib/api';
import type { Label } from '@/types';

const MOCK_LABELS: Label[] = [
  { id: 'label-1', name: 'bug', color: '#ef4444' },
  { id: 'label-2', name: 'feature', color: '#3b82f6' },
  { id: 'label-3', name: 'docs', color: '#8b5cf6' },
  { id: 'label-4', name: 'performance', color: '#f97316' },
  { id: 'label-5', name: 'backend', color: '#6b7280' },
];

export function useLabels() {
  const queryClient = useQueryClient();

  const { data: labels, isLoading, error } = useQuery({
    queryKey: ['labels'],
    queryFn: () => labelsApi.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: ({ name, color }: { name: string; color: string }) =>
      labelsApi.create(name, color),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['labels'] }),
  });

  return { labels: error ? MOCK_LABELS : labels, isLoading: isLoading && !error, createLabel: createMutation.mutate };
}
