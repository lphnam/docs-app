import { useQuery } from '@tanstack/react-query';
import { labelsApi } from '@/lib/api';

export function useLabels() {
  const { data: labels, isLoading } = useQuery({
    queryKey: ['labels'],
    queryFn: () => labelsApi.getAll(),
  });
  return { labels, isLoading, createLabel: (_name: string, _color: string) => {} };
}
