import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider }        from './context/ToastContext';
import AuthPage                 from './pages/auth/AuthPage';
import AppLayout                from './components/layout/AppLayout';

function RootRouter() {
  const { user } = useAuth();
  return user ? <AppLayout /> : <AuthPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <RootRouter />
      </ToastProvider>
    </AuthProvider>
  );
}
