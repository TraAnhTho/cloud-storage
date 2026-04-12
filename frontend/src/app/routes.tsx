import { createBrowserRouter, Navigate } from 'react-router';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Trash from './pages/Trash';
import Recent from './pages/Recent';
import Utilities from './pages/Utilities';
import AccountSettings from './pages/AccountSettings';
import AppLayout from './components/layout/AppLayout';

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: Login,
  },
  {
    path: '/',
    Component: AppLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'recent', Component: Recent },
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
