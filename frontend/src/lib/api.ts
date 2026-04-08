import axios from 'axios';
import type {
  LoginResponse, User, FileNode, DocContent, DocComment, CreateDocCommentInput,
  Ticket, CreateTicketInput, UpdateTicketInput, TicketFilters, TicketComment,
  TicketActivity, Epic, CreateEpicInput, Sprint, CreateSprintInput, Label,
} from '@/types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>('/api/auth/login', { email, password });
    return data;
  },
  me: async (): Promise<User> => {
    const { data } = await api.get<User>('/api/auth/me');
    return data;
  },
};

// ─── Docs ────────────────────────────────────────────────────────────────────
export const docsApi = {
  getTree: async (): Promise<FileNode[]> => {
    const { data } = await api.get<FileNode[]>('/api/docs/tree');
    return data;
  },
  getContent: async (path: string): Promise<DocContent> => {
    const { data } = await api.get<DocContent>('/api/docs/content', { params: { path } });
    return data;
  },
};

// ─── Doc Comments ────────────────────────────────────────────────────────────
export const docCommentsApi = {
  getByFilePath: async (filePath: string): Promise<DocComment[]> => {
    const { data } = await api.get<DocComment[]>('/api/doc-comments', { params: { filePath } });
    return data;
  },
  create: async (input: CreateDocCommentInput): Promise<DocComment> => {
    const { data } = await api.post<DocComment>('/api/doc-comments', input);
    return data;
  },
  resolve: async (id: string): Promise<DocComment> => {
    const { data } = await api.patch<DocComment>(`/api/doc-comments/${id}/resolve`);
    return data;
  },
};

// ─── Tickets ─────────────────────────────────────────────────────────────────
export const ticketsApi = {
  getAll: async (filters?: TicketFilters): Promise<Ticket[]> => {
    const { data } = await api.get<Ticket[]>('/api/tickets', { params: filters });
    return data;
  },
  search: async (q: string): Promise<Ticket[]> => {
    const { data } = await api.get<Ticket[]>('/api/tickets/search', { params: { q } });
    return data;
  },
  getOne: async (id: string): Promise<Ticket> => {
    const { data } = await api.get<Ticket>(`/api/tickets/${id}`);
    return data;
  },
  create: async (input: CreateTicketInput): Promise<Ticket> => {
    const { data } = await api.post<Ticket>('/api/tickets', input);
    return data;
  },
  update: async (id: string, input: UpdateTicketInput): Promise<Ticket> => {
    const { data } = await api.patch<Ticket>(`/api/tickets/${id}`, input);
    return data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/tickets/${id}`);
  },
  getComments: async (id: string): Promise<TicketComment[]> => {
    const { data } = await api.get<TicketComment[]>(`/api/tickets/${id}/comments`);
    return data;
  },
  addComment: async (id: string, body: string): Promise<TicketComment> => {
    const { data } = await api.post<TicketComment>(`/api/tickets/${id}/comments`, { body });
    return data;
  },
  getActivity: async (id: string): Promise<TicketActivity[]> => {
    const { data } = await api.get<TicketActivity[]>(`/api/tickets/${id}/activity`);
    return data;
  },
};

// ─── Epics ───────────────────────────────────────────────────────────────────
export const epicsApi = {
  getAll: async (): Promise<Epic[]> => {
    const { data } = await api.get<Epic[]>('/api/epics');
    return data;
  },
  create: async (input: CreateEpicInput): Promise<Epic> => {
    const { data } = await api.post<Epic>('/api/epics', input);
    return data;
  },
  update: async (id: string, input: Partial<CreateEpicInput & { status: string }>): Promise<Epic> => {
    const { data } = await api.patch<Epic>(`/api/epics/${id}`, input);
    return data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/epics/${id}`);
  },
};

// ─── Sprints ─────────────────────────────────────────────────────────────────
export const sprintsApi = {
  getAll: async (): Promise<Sprint[]> => {
    const { data } = await api.get<Sprint[]>('/api/sprints');
    return data;
  },
  create: async (input: CreateSprintInput): Promise<Sprint> => {
    const { data } = await api.post<Sprint>('/api/sprints', input);
    return data;
  },
  update: async (id: string, input: Partial<CreateSprintInput>): Promise<Sprint> => {
    const { data } = await api.patch<Sprint>(`/api/sprints/${id}`, input);
    return data;
  },
  start: async (id: string): Promise<Sprint> => {
    const { data } = await api.post<Sprint>(`/api/sprints/${id}/start`);
    return data;
  },
  complete: async (id: string): Promise<Sprint> => {
    const { data } = await api.post<Sprint>(`/api/sprints/${id}/complete`);
    return data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/sprints/${id}`);
  },
};

// ─── Labels ──────────────────────────────────────────────────────────────────
export const labelsApi = {
  getAll: async (): Promise<Label[]> => {
    const { data } = await api.get<Label[]>('/api/labels');
    return data;
  },
  create: async (name: string, color: string): Promise<Label> => {
    const { data } = await api.post<Label>('/api/labels', { name, color });
    return data;
  },
};
