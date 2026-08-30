import React, { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import AppRoutes from './routes/AppRoutes';

function AppContent() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  useEffect(() => {
    // Enable Dark Mode as default theme on initial application load
    if (!document.body.classList.contains('light-theme-active') && !document.body.classList.contains('dark-theme-active')) {
      document.body.classList.add('dark-theme-active');
    }
  }, []);

  return (
    <div style={{ minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column', margin: 0, padding: 0 }}>
      {!isLoginPage && <Navbar />}
      <main style={{
        flex: 1,
        padding: 0,
        margin: 0,
        width: '100%',
        maxWidth: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <AppRoutes />
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
