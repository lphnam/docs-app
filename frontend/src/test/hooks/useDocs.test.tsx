import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React, { useState } from 'react';
import { useDocs, useDocContent } from '@/hooks/useDocs';
import { docsApi } from '@/lib/api';

vi.mock('@/lib/api', () => ({
  docsApi: {
    getTree: vi.fn(),
    getContent: vi.fn(),
  },
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

const mockTree = [
  { name: 'intro.md', type: 'file' as const, path: 'intro.md' },
  { name: 'guides', type: 'directory' as const, path: 'guides', children: [
    { name: 'setup.md', type: 'file' as const, path: 'guides/setup.md' },
  ]},
];

describe('useDocs', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns tree from API on success', async () => {
    vi.mocked(docsApi.getTree).mockResolvedValue(mockTree);
    const { result } = renderHook(() => useDocs(), { wrapper });
    await waitFor(() => expect(result.current.tree).toBeDefined());
    expect(result.current.tree).toHaveLength(2);
    expect(result.current.tree![0].name).toBe('intro.md');
  });

  it('returns mock tree when API fails', async () => {
    vi.mocked(docsApi.getTree).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useDocs(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.tree).toBeDefined();
    expect(result.current.tree!.length).toBeGreaterThan(0);
    expect(result.current.tree![0]).toHaveProperty('name');
    expect(result.current.tree![0]).toHaveProperty('type');
  });
});

describe('useDocContent', () => {
  beforeEach(() => vi.clearAllMocks());

  it('fetches content for a given path', async () => {
    vi.mocked(docsApi.getContent).mockResolvedValue({ content: '# Hello', path: 'intro.md' });
    const { result } = renderHook(() => useDocContent('intro.md'), { wrapper });
    await waitFor(() => expect(result.current.content).toBeDefined());
    expect(result.current.content?.content).toBe('# Hello');
  });

  it('is disabled when path is empty', () => {
    const { result } = renderHook(() => useDocContent(''), { wrapper });
    expect(result.current.content).toBeUndefined();
    expect(vi.mocked(docsApi.getContent)).not.toHaveBeenCalled();
  });

  it('returns mock content when API fails', async () => {
    vi.mocked(docsApi.getContent).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useDocContent('some/path.md'), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.content).toBeDefined();
    expect(result.current.content!.content).toBeTruthy();
  });
});
