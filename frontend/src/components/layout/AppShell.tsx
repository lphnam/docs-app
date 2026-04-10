import { Outlet } from 'react-router-dom';
import { LeftSidebar } from './LeftSidebar';

export function AppShell() {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="w-56 shrink-0 overflow-y-auto border-r bg-muted/20">
        <LeftSidebar />
      </aside>
      <div className="flex flex-1 overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
