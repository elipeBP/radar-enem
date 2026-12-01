import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './useAuth';

/**
 * Rota protegida. Sem sessão -> /entrar. Com `exigirOnboarding`, quem
 * ainda não completou o perfil inicial é mandado para /bem-vindo antes de
 * acessar o restante do sistema.
 */
function RequireAuth({ exigirOnboarding = false }) {
  const { usuario } = useAuth();
  const location = useLocation();

  if (!usuario) {
    return <Navigate to="/entrar" replace state={{ de: location.pathname }} />;
  }

  if (exigirOnboarding && !usuario.onboardingCompleto) {
    return <Navigate to="/bem-vindo" replace />;
  }

  return <Outlet />;
}

export default RequireAuth;
