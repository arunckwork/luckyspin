
import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Registration from './components/Registration';
import GameEntry from './components/GameEntry';
// import { supabase } from './supabaseClient'; // Ensure this is initialized if needed for strict auth

// Wrapper to handle initial auth check
const AuthWrapper = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      // Check for token in cookies
      const getCookie = (name) => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
      };

      const token = getCookie('token');

      if (token) {
        // Determine if valid? For now, if token exists, assume valid and let them play.
        // Optionally verify with DB:
        // const { data } = await supabase.from('users').select('id').eq('token', token).single();
        // if (data) ...

        // If on login page, go to game
        if (location.pathname === '/') {
          navigate('/game', { replace: true });
        }
      } else {
        // If no token and trying to access game, go to login
        if (location.pathname !== '/') {
          navigate('/', { replace: true });
        }
      }
      setChecking(false);
    };

    checkAuth();
  }, [navigate, location]);

  if (checking) return null; // Or a loading spinner

  return children;
};

// Guard for protected routes
const ProtectedRoute = ({ children }) => {
  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
  };

  const token = getCookie('token');

  if (!token) {
    return <Navigate to="/" replace />;
  }
  return children;
};


function App() {
  return (
    <BrowserRouter>
      <AuthWrapper>
        <Routes>
          <Route path="/" element={<Registration />} />
          <Route
            path="/game"
            element={
              <ProtectedRoute>
                <GameEntry />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthWrapper>
    </BrowserRouter>
  );
}

export default App;
