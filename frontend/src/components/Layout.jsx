import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ITENS = [
  { to: '/', label: 'Painel', end: true },
  { to: '/produtos', label: 'Produtos' },
  { to: '/vender', label: 'Vender' },
];

export default function Layout() {
  const { usuario, sair } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div>
            <p className="text-lg font-bold text-blue-700">EstoqueFácil</p>
            <p className="text-xs text-gray-500">
              {usuario.nome} ({usuario.perfil === 'DONO' ? 'dono' : 'atendente'})
            </p>
          </div>
          <button
            type="button"
            onClick={sair}
            className="text-sm font-semibold text-gray-600 hover:text-gray-900"
          >
            Sair
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5 pb-28">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white">
        <div className="mx-auto flex max-w-3xl">
          {ITENS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex-1 py-4 text-center text-sm font-semibold ${
                  isActive ? 'text-blue-700' : 'text-gray-500'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
