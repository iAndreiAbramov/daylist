import { AccountPage } from '@/pages/account';
import { FinancePage } from '@/pages/finance';
import { NotesPage } from '@/pages/notes';
import { TaskDetailPage } from '@/pages/task-detail';
import { TasksPage } from '@/pages/tasks';
import { AppRoute } from '@/shared/routing/AppRoute';
import { Navigate, createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to={AppRoute.Tasks()} replace /> },
      {
        path: AppRoute.Tasks(),
        element: <TasksPage />,
        handle: { title: 'Задачи' },
      },
      {
        path: AppRoute.Tasks() + '/:id',
        element: <TaskDetailPage />,
        handle: { title: 'Задачи' },
      },
      {
        path: AppRoute.Notes(),
        element: <NotesPage />,
        handle: { title: 'Заметки' },
      },
      {
        path: AppRoute.Finance(),
        element: <FinancePage />,
        handle: { title: 'Финансы' },
      },
      {
        path: AppRoute.Account(),
        element: <AccountPage />,
        handle: { title: 'Аккаунт' },
      },
    ],
  },
]);
