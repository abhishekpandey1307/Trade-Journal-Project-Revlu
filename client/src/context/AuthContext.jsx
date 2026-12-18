// Holds the logged-in user state, restores session on refresh, and provides login, signup, and logout.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '../api/authApi';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredToken()));
  const navigate = useNavigate();
 
  const logout = useCallback(() => {
    clearStoredToken();
    setUser(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      return;
    }

    let isCancelled = false;
    authApi
      .getMe()
      .then(({ user: fetchedUser }) => {
        if (!isCancelled) {
          setUser(fetchedUser);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          clearStoredToken();
          setUser(null);
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const login = useCallback(async (payload) => {
    const { token, user: loggedInUser } = await authApi.login(payload);
    setStoredToken(token);
    setUser(loggedInUser);
  }, []);

  const signup = useCallback(async (payload) => {
    const { token, user: createdUser } = await authApi.signup(payload);
    setStoredToken(token);
    setUser(createdUser);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
