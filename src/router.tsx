import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { Layout } from './components/Layout/Layout.tsx';
import { AboutPage } from './pages/AboutPage/AboutPage.tsx';
import { CharactersPage } from './pages/CharactersPage/CharactersPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage/NotFoundPage.tsx';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Navigate to="/characters?page=1" replace />,
      },
      {
        path: 'characters',
        element: <CharactersPage />,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
];

export function createAppRouter() {
  return createBrowserRouter(routes);
}
