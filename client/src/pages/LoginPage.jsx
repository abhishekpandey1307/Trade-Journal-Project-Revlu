// Login page that connects AuthForm to AuthContext.login and redirects home on success.
import { Navigate, useNavigate } from 'react-router-dom';
import { AuthForm } from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async (payload) => {
    await login(payload);
    navigate('/', { replace: true });
  };

  return <AuthForm mode="login" onSubmit={handleLogin} />;
}
