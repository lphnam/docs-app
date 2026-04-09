import { NavLink, useLocation } from 'react-router-dom';
import { FileText, Kanban, List, Zap, GitBranch, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './ThemeToggle';
import { SearchBar } from './SearchBar';
import { useAuth } from '@/hooks/useAuth';
import { useDocs } from '@/hooks/useDocs';
import { DocTree } from '@/components/docs/DocTree';

const projectLinks = [
  { to: '/board', label: 'Board', icon: Kanban },
  { to: '/backlog', label: 'Backlog', icon: List },
  { to: '/sprints', label: 'Sprints', icon: GitBranch },
  { to: '/epics', label: 'Epics', icon: Zap },
];

export function LeftSidebar() {
  const { logout, user } = useAuth();
  const location = useLocation();
  const isDocsActive = location.pathname.startsWith('/docs');
  const { tree } = useDocs();

  return (
    <div className="flex flex-col h-full py-3">
      {/* App header */}
      <div className="px-3 mb-4 flex items-center justify-between">
        <span className="font-bold text-sm tracking-tight">docs-app</span>
        <ThemeToggle />
      </div>

      {/* Search */}
      <div className="px-3 mb-3">
        <SearchBar />
      </div>

      {/* Docs section */}
      <div className="px-3 mb-2">
        <NavLink
          to="/docs"
          className={cn(
            'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors',
            isDocsActive
              ? 'bg-accent text-accent-foreground'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          )}
        >
          <FileText className="h-4 w-4" />
          Docs
        </NavLink>
        {isDocsActive && tree && (
          <div className="mt-1 ml-1 max-h-72 overflow-y-auto">
            <DocTree nodes={tree} />
          </div>
        )}
      </div>

      {/* Project section */}
      <div className="px-3 mb-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 px-2">
          Project
        </p>
        <nav className="space-y-0.5">
          {projectLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors',
                  isActive
                    ? 'bg-accent text-accent-foreground font-medium'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* User + logout */}
      <div className="px-3 border-t pt-3">
        <div className="flex items-center gap-2 px-2 py-1">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">{user?.name ?? user?.email}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={logout} aria-label="Sign out">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
