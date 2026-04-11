import { AccountPage } from '@/pages/account';
import { FinancePage } from '@/pages/finance';
import { NotesPage } from '@/pages/notes';
import { TasksPage } from '@/pages/tasks';
import { AppRoute } from '@/shared/routing/AppRoute';
import { Navigate, createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to={AppRoute.Tasks()} replace /> },
      { path: AppRoute.Tasks(), element: <TasksPage /> },
      { path: AppRoute.Notes(), element: <NotesPage /> },
      { path: AppRoute.Finance(), element: <FinancePage /> },
      { path: AppRoute.Account(), element: <AccountPage /> },
    ],
  },
]);
