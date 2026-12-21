import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { Customers } from './pages/Customers';
import { Predictor } from './pages/Predictor';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Landing } from './pages/Landing';
import { api } from './services/api';

const normalizePath = (pathname) => {
  if (pathname === '/login' || pathname === '/register') return pathname;
  return '/';
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(api.auth.isAuthenticated());
  const [route, setRoute] = useState(() => normalizePath(window.location.pathname));
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'customers', 'simulator'

  const navigate = useCallback((path, replace = false) => {
    const next = normalizePath(path);
    if (replace) {
      window.history.replaceState({}, '', next);
    } else if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setRoute(next);
    window.scrollTo(0, 0);
  }, []);

  // Keep state synced with browser Back/Forward
  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Logged-in users visiting /login or /register redirect cleanly to dashboard "/"
  useEffect(() => {
    if (isAuthenticated && (route === '/login' || route === '/register')) {
      navigate('/', true);
    }
  }, [isAuthenticated, route, navigate]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setActiveTab('dashboard');
    navigate('/', true);
  };

  const handleLogout = () => {
    api.auth.logout();
    setIsAuthenticated(false);
    navigate('/login', true);
  };

  // Unauthenticated routes: "/" -> Landing, "/login" -> Login, "/register" -> Register
  if (!isAuthenticated) {
    if (route === '/login') {
      return (
        <Login
          onLoginSuccess={handleLoginSuccess}
          switchToRegister={() => navigate('/register')}
          goHome={() => navigate('/')}
        />
      );
    }
    if (route === '/register') {
      return (
        <Register
          onRegisterSuccess={() => navigate('/login')}
          switchToLogin={() => navigate('/login')}
          goHome={() => navigate('/')}
        />
      );
    }
    return (
      <Landing
        onNavigateLogin={() => navigate('/login')}
        onNavigateRegister={() => navigate('/register')}
      />
    );
  }

  // Authenticated application shell
  return (
    <div className="flex bg-ivory min-h-screen">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
      />

      <main className="flex-1 flex flex-col min-h-screen overflow-hidden bg-ivory">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'customers' && <Customers />}
        {activeTab === 'simulator' && <Predictor />}
      </main>
    </div>
  );
}

export default App;
