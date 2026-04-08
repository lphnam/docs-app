import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/pages/LoginPage';
import { DocsPage } from '@/pages/DocsPage';
import { BoardPage } from '@/pages/BoardPage';
import { BacklogPage } from '@/pages/BacklogPage';
import { SprintsPage } from '@/pages/SprintsPage';
import { EpicsPage } from '@/pages/EpicsPage';
import { TicketPage } from '@/pages/TicketPage';

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <Navigate to="/docs" replace /> },
          { path: '/docs', element: <DocsPage /> },
          { path: '/docs/*', element: <DocsPage /> },
          { path: '/board', element: <BoardPage /> },
          { path: '/backlog', element: <BacklogPage /> },
          { path: '/sprints', element: <SprintsPage /> },
          { path: '/epics', element: <EpicsPage /> },
          { path: '/tickets/:id', element: <TicketPage /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
