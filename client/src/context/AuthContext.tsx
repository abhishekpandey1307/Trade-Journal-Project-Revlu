import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AuthRequest, AuthUser } from '../../../shared/types';
import * as authApi from '../api/authApi';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../api/client';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (payload: AuthRequest) => Promise<void>;
  signup: (payload: AuthRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredToken()));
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

  const login = useCallback(async (payload: AuthRequest) => {
    const { token, user: loggedInUser } = await authApi.login(payload);
    setStoredToken(token);
    setUser(loggedInUser);
  }, []);

  const signup = useCallback(async (payload: AuthRequest) => {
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
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
