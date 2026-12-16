import React, { useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import { BudgetProvider } from './context/BudgetContext';
import DashboardLayout from './layouts/DashboardLayout';
import AuthPage from './pages/AuthPage';
import BudgetSavingsPage from './pages/dashboard/BudgetSavingsPage';
import ExpensesPage from './pages/dashboard/ExpensesPage';
import IncomePage from './pages/dashboard/IncomePage';
import InsightsPage from './pages/dashboard/InsightsPage';
import NotificationsPage from './pages/dashboard/NotificationsPage';
import OverviewPage from './pages/dashboard/OverviewPage';
import SettingsPage from './pages/dashboard/SettingsPage';
import TransactionsPage from './pages/dashboard/TransactionsPage';
import { clearSession, getStoredUser, getToken } from './services/authService';

function AppRoutes() {
  const [session, setSession] = useState(() => {
    const token = getToken();
    const user = getStoredUser();
    return token && user ? { token, user } : null;
  });

  const navigate = useNavigate();

  const handleAuthSuccess = (data) => {
    if (data?.token && data?.user) {
      setSession({ token: data.token, user: data.user });
      navigate('/dashboard', { replace: true });
    }
  };

  const handleSignOut = () => {
    clearSession();
    setSession(null);
    navigate('/', { replace: true });
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          session ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage onAuthSuccess={handleAuthSuccess} />
          )
        }
      />

      <Route
        path="/dashboard"
        element={
          session ? (
            <BudgetProvider initialUser={session.user} onLogout={handleSignOut}>
              <DashboardLayout />
            </BudgetProvider>
          ) : (
            <Navigate to="/" replace />
          )
        }
      >
        <Route index element={<OverviewPage />} />
        <Route path="income" element={<IncomePage />} />
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="budget-savings" element={<BudgetSavingsPage />} />
        <Route path="insights" element={<InsightsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route
        path="*"
        element={<Navigate to={session ? '/dashboard' : '/'} replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
