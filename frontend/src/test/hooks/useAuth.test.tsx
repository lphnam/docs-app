import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { authApi } from '@/lib/api';

vi.mock('@/lib/api', () => ({
  authApi: {
    login: vi.fn(),
    me: vi.fn(),
  },
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe('useAuth', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('returns undefined user when no token in localStorage', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.user).toBeUndefined();
  });

  it('fetches user when token exists in localStorage', async () => {
    localStorage.setItem('access_token', 'tok123');
    vi.mocked(authApi.me).mockResolvedValue({ id: '1', email: 'a@b.com', name: 'Alice', role: 'member' });
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.user).toBeDefined());
    expect(result.current.user?.email).toBe('a@b.com');
  });

  it('login stores token in localStorage', async () => {
    vi.mocked(authApi.login).mockResolvedValue({ access_token: 'newtoken' });
    vi.mocked(authApi.me).mockResolvedValue({ id: '2', email: 'b@b.com', name: 'Bob', role: 'admin' });
    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      result.current.login({ email: 'b@b.com', password: 'pass' });
    });
    await waitFor(() => expect(localStorage.getItem('access_token')).toBe('newtoken'));
  });

  it('logout clears token from localStorage', async () => {
    localStorage.setItem('access_token', 'tok');
    vi.mocked(authApi.me).mockResolvedValue({ id: '1', email: 'a@b.com', name: 'A', role: 'member' });
    const { result } = renderHook(() => useAuth(), { wrapper });
    act(() => result.current.logout());
    expect(localStorage.getItem('access_token')).toBeNull();
  });
});
