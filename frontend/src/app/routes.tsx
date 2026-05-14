import { createBrowserRouter, Navigate } from 'react-router';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Trash from './pages/Trash';
import Recent from './pages/Recent';
import Starred from './pages/Starred';
import Favorites from './pages/Favorites';
import Utilities from './pages/Utilities';
import AccountSettings from './pages/AccountSettings';
import SharedFile from './pages/SharedFile';
import AppLayout from './components/layout/AppLayout';

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: Login,
  },
  {
    path: '/share/:token',
    Component: SharedFile,
  },
  {
    path: '/',
    Component: AppLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'recent', Component: Recent },
      { path: 'starred', Component: Starred },
      { path: 'favorites', Component: Favorites },
      { path: 'utilities', Component: Utilities },
      { path: 'trash', Component: Trash },
      { path: 'account', Component: AccountSettings },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  }
]);
