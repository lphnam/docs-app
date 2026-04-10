// ─── Auth ────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string | null;
  role: 'admin' | 'member';
}

export interface LoginResponse {
  access_token: string;
}

// ─── Docs ────────────────────────────────────────────────────────────────────
export interface FileNode {
  name: string;
  type: 'file' | 'directory';
  path: string;
  children?: FileNode[];
}

export interface DocContent {
  content: string;
  path: string;
}

// ─── Doc Comments ────────────────────────────────────────────────────────────
export interface DocComment {
  id: string;
  filePath: string;
  author: User;
  body: string;
  resolved: boolean;
  parentId: string | null;
  createdAt: string;
}

export interface CreateDocCommentInput {
  filePath: string;
  body: string;
  parentId?: string;
}

// ─── Labels ──────────────────────────────────────────────────────────────────
export interface Label {
  id: string;
  name: string;
  color: string;
}

// ─── Epics ───────────────────────────────────────────────────────────────────
export interface Epic {
  id: string;
  title: string;
  description: string | null;
  status: 'open' | 'closed';
  createdAt: string;
  updatedAt: string;
}

export interface CreateEpicInput {
  title: string;
  description?: string;
  status?: 'open' | 'closed';
}

// ─── Sprints ─────────────────────────────────────────────────────────────────
export interface Sprint {
  id: string;
  title: string;
  startDate: string | null;
  endDate: string | null;
  status: 'planned' | 'active' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface CreateSprintInput {
  title: string;
  startDate?: string;
  endDate?: string;
}

// ─── Tickets ─────────────────────────────────────────────────────────────────
export type TicketStatus = 'backlog' | 'todo' | 'in_progress' | 'done';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Ticket {
  id: string;
  title: string;
  description: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  assignee: User | null;
  epic: Epic | null;
  sprint: Sprint | null;
  labels: Label[];
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketInput {
  title: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  assigneeId?: string;
  epicId?: string;
  sprintId?: string;
}

export interface UpdateTicketInput extends Partial<CreateTicketInput> {
  labelIds?: string[];
}

export interface TicketComment {
  id: string;
  author: User;
  body: string;
  createdAt: string;
}

export interface TicketActivity {
  id: string;
  actor: User;
  type: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

// ─── Filter ──────────────────────────────────────────────────────────────────
export interface TicketFilters {
  status?: TicketStatus;
  sprintId?: string;
  epicId?: string;
}
