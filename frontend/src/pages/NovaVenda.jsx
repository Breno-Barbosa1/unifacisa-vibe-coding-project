import { useState } from 'react';
import { api, mensagemDeErro } from '../services/api';
import { useProdutos } from '../hooks/useProdutos';
import { moeda } from '../utils/formatar';

export default function NovaVenda() {
  const [busca, setBusca] = useState('');
  const { produtos, carregando, erro: erroLista, recarregar } = useProdutos(busca);
  const [carrinho, setCarrinho] = useState([]); // [{ produto, quantidade }]
  const [erro, setErro] = useState('');
  const [concluida, setConcluida] = useState(null);
  const [enviando, setEnviando] = useState(false);

  function adicionar(produto) {
    setErro('');
    setConcluida(null);
    setCarrinho((atual) => {
      const item = atual.find((i) => i.produto.id === produto.id);
      if (item) {
        // RN01 no frontend: não passa do estoque (o backend também valida).
        if (item.quantidade >= produto.quantidade) return atual;
        return atual.map((i) => (i.produto.id === produto.id ? { ...i, quantidade: i.quantidade + 1 } : i));
      }
      if (produto.quantidade < 1) return atual;
      return [...atual, { produto, quantidade: 1 }];
    });
  }

  function alterar(id, delta) {
    setCarrinho((atual) =>
      atual.map((i) =>
        i.produto.id === id
          ? { ...i, quantidade: Math.min(Math.max(i.quantidade + delta, 1), i.produto.quantidade) }
          : i,
      ),
    );
  }

  const remover = (id) => setCarrinho((atual) => atual.filter((i) => i.produto.id !== id));

  // Cálculo em centavos para evitar erros de ponto flutuante.
  const total = carrinho.reduce((soma, i) => soma + Math.round(i.produto.precoVenda * 100) * i.quantidade, 0) / 100;

  async function finalizar() {
    setErro('');
    setEnviando(true);
    try {
      const itens = carrinho.map((i) => ({ produtoId: i.produto.id, quantidade: i.quantidade }));
      const { data } = await api.post('/vendas', { itens });
      setConcluida(data);
      setCarrinho([]);
      recarregar();
    } catch (e) {
      setErro(mensagemDeErro(e)); // ex.: 409 com a quantidade disponível
      recarregar();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Nova venda</h1>

      {concluida && (
        <div className="msg-ok" role="status">
          <p className="font-semibold">
            Venda #{concluida.id} registrada: {moeda(concluida.total)}
          </p>
          {concluida.alertas.length > 0 && (
            <p className="mt-1 text-red-700">
              Estoque baixo: {concluida.alertas.map((a) => `${a.nome} (${a.quantidade})`).join(', ')}
            </p>
          )}
        </div>
      )}

      <section className="space-y-3">
        <input
          type="search"
          className="campo"
          placeholder="Buscar produto..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          aria-label="Buscar produto"
        />
        {erroLista && <p className="msg-erro" role="alert">{erroLista}</p>}
        {carregando && <p className="text-gray-500">Carregando...</p>}
        <ul className="max-h-64 space-y-2 overflow-auto">
          {produtos.map((p) => (
            <li key={p.id} className="cartao flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-semibold text-gray-900">{p.nome}</p>
                <p className="text-sm text-gray-600">{moeda(p.precoVenda)} | estoque: {p.quantidade}</p>
              </div>
              <button type="button" className="btn-secundario" onClick={() => adicionar(p)} disabled={p.quantidade < 1}>
                {p.quantidade < 1 ? 'Sem estoque' : 'Adicionar'}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="cartao space-y-3">
        <h2 className="font-semibold text-gray-900">Itens da venda</h2>
        {carrinho.length === 0 && <p className="text-sm text-gray-500">Nenhum item adicionado.</p>}
        <ul className="divide-y divide-gray-100">
          {carrinho.map((i) => (
            <li key={i.produto.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium text-gray-900">{i.produto.nome}</p>
                <p className="text-sm text-gray-600">
                  {i.quantidade} x {moeda(i.produto.precoVenda)} = {moeda(i.quantidade * i.produto.precoVenda)}
                </p>
                {i.quantidade >= i.produto.quantidade && (
                  <p className="text-xs text-gray-500">Máximo disponível em estoque.</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button type="button" className="btn-secundario px-3 py-2" onClick={() => alterar(i.produto.id, -1)} aria-label={`Diminuir ${i.produto.nome}`}>-</button>
                <span className="w-6 text-center font-semibold">{i.quantidade}</span>
                <button type="button" className="btn-secundario px-3 py-2" onClick={() => alterar(i.produto.id, 1)} disabled={i.quantidade >= i.produto.quantidade} aria-label={`Aumentar ${i.produto.nome}`}>+</button>
                <button type="button" className="px-2 text-sm font-semibold text-red-700" onClick={() => remover(i.produto.id)}>Remover</button>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between border-t border-gray-200 pt-3 text-lg font-bold">
          <span>Total</span>
          <span>{moeda(total)}</span>
        </div>

        {erro && <p className="msg-erro" role="alert">{erro}</p>}

        <button type="button" className="btn-primario w-full" onClick={finalizar} disabled={carrinho.length === 0 || enviando}>
          {enviando ? 'Finalizando...' : 'Finalizar venda'}
        </button>
      </section>
    </div>
  );
}
