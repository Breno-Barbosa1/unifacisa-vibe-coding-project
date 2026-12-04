import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Exige login; com somenteDono, também exige o perfil DONO (RN03 no frontend).
// A segurança real continua no backend: aqui é só experiência de uso.
export default function RotaProtegida({ children, somenteDono = false }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" replace />;
  if (somenteDono && usuario.perfil !== 'DONO') return <Navigate to="/" replace />;
  return children;
}
