import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { docCommentsApi } from '@/lib/api';
import type { CreateDocCommentInput } from '@/types';

export function useDocComments(filePath: string) {
  const queryClient = useQueryClient();

  const { data: comments, isLoading, error } = useQuery({
    queryKey: ['doc-comments', filePath],
    queryFn: () => docCommentsApi.getByFilePath(filePath),
    enabled: !!filePath,
  });

  const addMutation = useMutation({
    mutationFn: (input: CreateDocCommentInput) => docCommentsApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['doc-comments', filePath] }),
  });

  const resolveMutation = useMutation({
    mutationFn: (id: string) => docCommentsApi.resolve(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['doc-comments', filePath] }),
  });

  return {
    comments: error ? [] : comments,
    isLoading: isLoading && !error,
    addComment: addMutation.mutate,
    resolveComment: resolveMutation.mutate,
  };
}
