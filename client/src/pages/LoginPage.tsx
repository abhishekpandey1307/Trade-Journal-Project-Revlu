import { Navigate, useNavigate } from 'react-router-dom';
import type { AuthRequest } from '../../../shared/types';
import { AuthForm } from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async (payload: AuthRequest) => {
    await login(payload);
    navigate('/', { replace: true });
  };

  return <AuthForm mode="login" onSubmit={handleLogin} />;
}
