import { useAuth } from '../contexts/AuthContext';

export default function Painel() {
  const { usuario } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Painel</h1>
      <p className="mt-2 text-gray-600">Bem-vindo, {usuario.nome}.</p>
    </div>
  );
}
