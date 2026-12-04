import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, mensagemDeErro } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useProdutos } from '../hooks/useProdutos';
import { moeda } from '../utils/formatar';

export default function Produtos() {
  const { ehDono } = useAuth();
  const [busca, setBusca] = useState('');
  const { produtos, carregando, erro, recarregar } = useProdutos(busca);
  const [erroAcao, setErroAcao] = useState('');

  async function desativar(produto) {
    if (!window.confirm(`Desativar "${produto.nome}"? O histórico de vendas será mantido.`)) return;
    setErroAcao('');
    try {
      await api.delete(`/produtos/${produto.id}`);
      recarregar();
    } catch (e) {
      setErroAcao(mensagemDeErro(e));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
        {ehDono && (
          <Link to="/produtos/novo" className="btn-primario">+ Novo produto</Link>
        )}
      </div>

      <input
        type="search"
        className="campo"
        placeholder="Buscar produto..."
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        aria-label="Buscar produto"
      />

      {(erro || erroAcao) && <p className="msg-erro" role="alert">{erro || erroAcao}</p>}
      {carregando && <p className="text-gray-500">Carregando...</p>}
      {!carregando && !erro && produtos.length === 0 && (
        <p className="text-gray-500">Nenhum produto encontrado.</p>
      )}

      <ul className="space-y-3">
        {produtos.map((p) => {
          const baixo = p.quantidade <= p.estoqueMinimo;
          return (
            <li key={p.id} className="cartao">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900">{p.nome}</p>
                  <p className="text-sm text-gray-500">{p.categoria?.nome ?? 'Sem categoria'}</p>
                  <p className="mt-1 text-sm text-gray-700">
                    Qtd: {p.quantidade} | {moeda(p.precoVenda)}
                  </p>
                </div>
                {baixo && <span className="etiqueta-baixo">baixo</span>}
              </div>
              {ehDono && (
                <div className="mt-3 flex gap-3 text-sm font-semibold">
                  <Link
                    to={`/produtos/${p.id}/editar`}
                    state={{ produto: p }}
                    className="text-blue-700 hover:underline"
                  >
                    Editar
                  </Link>
                  <button
                    type="button"
                    onClick={() => desativar(p)}
                    className="text-red-700 hover:underline"
                  >
                    Desativar
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
