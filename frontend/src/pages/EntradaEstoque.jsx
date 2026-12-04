import { useState } from 'react';
import { api, mensagemDeErro } from '../services/api';
import { useProdutos } from '../hooks/useProdutos';

export default function EntradaEstoque() {
  const [busca, setBusca] = useState('');
  const { produtos, carregando, erro: erroLista, recarregar } = useProdutos(busca);
  const [produtoId, setProdutoId] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');
    setOk('');
    const qtd = Number(quantidade);
    if (!produtoId) return setErro('Escolha um produto.');
    if (!Number.isInteger(qtd) || qtd <= 0) {
      return setErro('Informe uma quantidade inteira maior que zero.');
    }

    setEnviando(true);
    try {
      const { data } = await api.post('/estoque/entradas', { produtoId: Number(produtoId), quantidade: qtd });
      setOk(`Entrada registrada. ${data.produto.nome} agora tem ${data.produto.quantidade} unidades.`);
      setQuantidade('');
      recarregar();
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Entrada de estoque</h1>
      <form onSubmit={enviar} className="cartao space-y-4">
        <div>
          <label htmlFor="busca" className="rotulo">Buscar produto</label>
          <input id="busca" type="search" className="campo" placeholder="Digite parte do nome" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>

        <div>
          <label htmlFor="produto" className="rotulo">Produto</label>
          <select id="produto" className="campo" value={produtoId} onChange={(e) => setProdutoId(e.target.value)}>
            <option value="">{carregando ? 'Carregando...' : 'Selecione...'}</option>
            {produtos.map((p) => (
              <option key={p.id} value={p.id}>{p.nome} (estoque: {p.quantidade})</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="quantidade" className="rotulo">Quantidade comprada</label>
          <input id="quantidade" type="number" step="1" min="1" className="campo" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} />
        </div>

        {(erro || erroLista) && <p className="msg-erro" role="alert">{erro || erroLista}</p>}
        {ok && <p className="msg-ok" role="status">{ok}</p>}

        <button type="submit" className="btn-primario w-full" disabled={enviando}>
          {enviando ? 'Registrando...' : 'Registrar entrada'}
        </button>
      </form>
    </div>
  );
}
