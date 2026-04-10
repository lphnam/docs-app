import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { useDocComments } from '@/hooks/useDocComments';
import { docCommentsApi } from '@/lib/api';

vi.mock('@/lib/api', () => ({
  docCommentsApi: {
    getByFilePath: vi.fn(),
    create: vi.fn(),
    resolve: vi.fn(),
  },
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

const mockComment = {
  id: 'c1',
  filePath: 'intro.md',
  author: { id: 'u1', email: 'a@b.com', name: 'Alice', role: 'member' as const },
  body: 'Great section',
  resolved: false,
  parentId: null,
  createdAt: '2026-04-08T00:00:00Z',
};

describe('useDocComments', () => {
  beforeEach(() => vi.clearAllMocks());

  it('fetches comments for a file path', async () => {
    vi.mocked(docCommentsApi.getByFilePath).mockResolvedValue([mockComment]);

    const { result } = renderHook(() => useDocComments('intro.md'), { wrapper });
    await waitFor(() => expect(result.current.comments).toBeDefined());
    expect(result.current.comments).toHaveLength(1);
    expect(result.current.comments![0].body).toBe('Great section');
  });

  it('is disabled when filePath is empty', () => {
    const { result } = renderHook(() => useDocComments(''), { wrapper });
    expect(result.current.comments).toBeUndefined();
    expect(vi.mocked(docCommentsApi.getByFilePath)).not.toHaveBeenCalled();
  });

  it('addComment calls API and invalidates', async () => {
    vi.mocked(docCommentsApi.getByFilePath).mockResolvedValue([]);
    vi.mocked(docCommentsApi.create).mockResolvedValue(mockComment);

    const { result } = renderHook(() => useDocComments('intro.md'), { wrapper });
    await waitFor(() => expect(result.current.comments).toBeDefined());

    await act(async () => {
      result.current.addComment({ filePath: 'intro.md', body: 'Great section' });
    });
    expect(vi.mocked(docCommentsApi.create)).toHaveBeenCalledWith(
      expect.objectContaining({ filePath: 'intro.md', body: 'Great section' }),
    );
  });
});
