import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, mensagemDeErro } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function Painel() {
  const { usuario, ehDono } = useAuth();
  const [alertas, setAlertas] = useState(null);
  const [erro, setErro] = useState('');

  // O alerta de estoque baixo é exclusivo do dono (rota protegida no backend).
  useEffect(() => {
    if (!ehDono) return;
    api
      .get('/estoque/alertas')
      .then(({ data }) => setAlertas(data))
      .catch((e) => setErro(mensagemDeErro(e)));
  }, [ehDono]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Painel</h1>
        <p className="mt-1 text-gray-600">Bem-vindo, {usuario.nome}.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Link to="/vender" className="btn-primario sm:col-span-3">Nova venda</Link>
        <Link to="/produtos" className="btn-secundario">Produtos</Link>
        {ehDono && (
          <Link to="/estoque/entrada" className="btn-secundario">Entrada de estoque</Link>
        )}
      </div>

      {erro && <p className="msg-erro" role="alert">{erro}</p>}

      {ehDono && alertas && alertas.length > 0 && (
        <section className="rounded-xl border border-red-200 bg-red-50 p-4">
          <h2 className="font-semibold text-red-800">
            Alerta de estoque baixo: {alertas.length} {alertas.length === 1 ? 'produto' : 'produtos'}
          </h2>
          <ul className="mt-2 space-y-1 text-sm text-red-900">
            {alertas.map((p) => (
              <li key={p.id} className="flex justify-between">
                <span>{p.nome}</span>
                <span>Qtd: {p.quantidade} (mín. {p.estoqueMinimo})</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ehDono && alertas && alertas.length === 0 && (
        <p className="msg-ok">Estoque em dia: nenhum produto abaixo do mínimo.</p>
      )}
    </div>
  );
}
