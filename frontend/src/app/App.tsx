import React from 'react';
import { RouterProvider } from 'react-router';
import { Provider } from 'react-redux';
import { store } from './store/store';
import { router } from './routes';
import { Toaster } from 'sonner';

export default function App() {
  return (
    <Provider store={store}>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors />
    </Provider>
  );
}