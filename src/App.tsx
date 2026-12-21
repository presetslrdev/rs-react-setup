import { useMemo } from 'react';
import { RouterProvider } from 'react-router';
import { createAppRouter } from './router.tsx';
import './styles/global.css';

export function App() {
  const router = useMemo(() => createAppRouter(), []);

  return <RouterProvider router={router} />;
}
