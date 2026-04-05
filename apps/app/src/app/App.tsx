import { initAuthListeners } from '@/entities/auth';
import React, { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';

export const App: React.FC = () => {
  useEffect(() => initAuthListeners(), []);

  return <RouterProvider router={router} />;
};
