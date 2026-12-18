// Signup page that connects AuthForm to AuthContext.signup and redirects home on success.
import { Navigate, useNavigate } from 'react-router-dom';
import { AuthForm } from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';

export function SignupPage() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSignup = async (payload) => {
    await signup(payload);
    navigate('/', { replace: true });
  };

  return <AuthForm mode="signup" onSubmit={handleSignup} />;
}
